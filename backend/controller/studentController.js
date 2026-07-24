const User = require('../model/User');
const bcrypt = require('bcryptjs');
const logActivity = require('../utils/auditLogger');
const fs = require('fs');
const csv = require('csv-parser');

// @desc    Get all students
// @route   GET /api/students
// @access  Private/Admin
const getStudents = async (req, res) => {
  try {
    const { search, department, batch } = req.query;
    let query = { role: 'Student' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { registerNo: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }
    
    if (batch) {
      query.year = batch;
    }

    const students = await User.find(query).select('-password').populate('teamId');
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add a single student
// @route   POST /api/students
// @access  Private/Admin
const addStudent = async (req, res) => {
  const { name, email, password, registerNo, department, year, phone } = req.body;

  try {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const regExists = await User.findOne({ registerNo });
    if (regExists) {
      return res.status(400).json({ message: 'Register number already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'password123', salt); // Default password

    const student = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'Student',
      registerNo,
      department,
      year,
      phone
    });

    await logActivity(req.user._id, 'STUDENT_ADD', `Added student ${student.name} (${student.registerNo})`, req);
    res.status(201).json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a student
// @route   PUT /api/students/:id
// @access  Private/Admin
const updateStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'Student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    student.name = req.body.name || student.name;
    student.email = req.body.email || student.email;
    student.registerNo = req.body.registerNo || student.registerNo;
    student.department = req.body.department || student.department;
    student.year = req.body.year || student.year;
    student.phone = req.body.phone || student.phone;
    student.status = req.body.status || student.status;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      student.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedStudent = await student.save();
    await logActivity(req.user._id, 'STUDENT_UPDATE', `Updated student ${student.name}`, req);
    res.json(updatedStudent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a student
// @route   DELETE /api/students/:id
// @access  Private/Admin
const deleteStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'Student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    await logActivity(req.user._id, 'STUDENT_DELETE', `Deleted student ${student.name} (${student.registerNo})`, req);
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Bulk Import students via CSV
// @route   POST /api/students/import
// @access  Private/Admin
const importStudents = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a CSV file' });
  }

  const results = [];
  const errors = [];
  const filePath = req.file.path;

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        let importedCount = 0;
        const defaultPassword = 'password123';
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(defaultPassword, salt);

        for (const row of results) {
          const { name, email, registerNo, department, year, phone } = row;

          if (!name || !email || !registerNo) {
            errors.push(`Missing required fields for: ${JSON.stringify(row)}`);
            continue;
          }

          // Check if already exists
          const exists = await User.findOne({ $or: [{ email }, { registerNo }] });
          if (exists) {
            errors.push(`Duplicate email/registerNo for student: ${name} (${registerNo})`);
            continue;
          }

          await User.create({
            name,
            email,
            password: hashedPassword,
            role: 'Student',
            registerNo,
            department,
            year: year || '1st Year',
            phone: phone || ''
          });
          importedCount++;
        }

        // Clean up file
        fs.unlinkSync(filePath);

        await logActivity(req.user._id, 'STUDENT_IMPORT_CSV', `Imported ${importedCount} students from CSV`, req);
        res.status(201).json({
          message: `Successfully imported ${importedCount} students.`,
          errors
        });
      } catch (error) {
        console.error(error);
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ message: 'Failed to process CSV file' });
      }
    });
};

module.exports = {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  importStudents
};
