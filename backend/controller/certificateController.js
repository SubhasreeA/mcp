const Certificate = require('../model/Certificate');
const User = require('../model/User');
const Project = require('../model/Project');
const Team = require('../model/Team');
const path = require('path');
const os = require('os');
const generateCertificatePDF = require('../utils/certificateGenerator');

/**
 * Get the local network IP so QR codes work when scanned from phones on the same WiFi.
 * Falls back to localhost if no network interface is found.
 */
const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

// @desc    Get current student's certificate
// @route   GET /api/certificates/my-certificate
// @access  Private/Student
const getMyCertificate = async (req, res) => {
  try {
    let certificate = await Certificate.findOne({ studentId: req.user._id })
      .populate('studentId', 'name registerNo department year')
      .populate('projectId', 'title domain status');

    if (!certificate) {
      // Check if student has a completed project
      const student = await User.findById(req.user._id);
      if (student && student.projectId) {
        const project = await Project.findById(student.projectId);
        if (project && project.status === 'Completed') {
          const team = await Team.findById(project.teamId);
          
          let mentorName = 'Faculty Advisor';
          if (project.mentorId) {
            const mentor = await User.findById(project.mentorId);
            if (mentor) {
              mentorName = mentor.name;
            }
          } else if (team && team.mentorId) {
            const mentor = await User.findById(team.mentorId);
            if (mentor) {
              mentorName = mentor.name;
            }
          }

          // Fetch an active Admin user for the administrator signature
          let adminName = 'Administrator';
          const adminUser = await User.findOne({ role: 'Admin', status: 'Active' });
          if (adminUser) {
            adminName = adminUser.name;
          }

          // Determine Academic Year dynamically
          const today = new Date();
          const currentYear = today.getFullYear();
          const currentMonth = today.getMonth();
          const academicYear = currentMonth >= 5 
            ? `${currentYear}-${currentYear + 1}`
            : `${currentYear - 1}-${currentYear}`;

          const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;

          certificate = new Certificate({
            studentId: student._id,
            projectId: project._id,
            projectTitle: project.title,
            mentorName,
            adminName,
            academicYear,
            certificateUrl: 'temp',
            qrCode: 'temp'
          });
          await certificate.save();

          const filename = `certificate_${student._id}_${project._id}.pdf`;
          const outputPath = path.join(__dirname, '..', 'uploads', 'certificates', filename);

          // Use local network IP so phones can scan the QR code on the same WiFi
          const localIP = getLocalIP();
          const verifyUrl = `http://${localIP}:5173/verify-certificate/${certificate._id}`;

          await generateCertificatePDF({
            studentName: student.name,
            registerNo: student.registerNo,
            projectTitle: project.title,
            mentorName,
            adminName,
            academicYear,
            issueDate: formattedDate,
            verifyUrl,
            outputPath
          });

          certificate.certificateUrl = `/uploads/certificates/${filename}`;
          certificate.qrCode = certificate._id.toString();
          await certificate.save();

          // Fetch again fully populated
          certificate = await Certificate.findById(certificate._id)
            .populate('studentId', 'name registerNo department year')
            .populate('projectId', 'title domain status');
        }
      }
    }

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found. Ensure your project status is set to Completed.' });
    }

    res.json(certificate);
  } catch (error) {
    console.error('Error in getMyCertificate:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Verify certificate details publicly
// @route   GET /api/certificates/verify/:id
// @access  Public
const verifyCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findById(req.params.id)
      .populate('studentId', 'name registerNo department year')
      .populate('projectId', 'title domain status');

    if (!certificate) {
      return res.status(404).json({ message: 'Invalid certificate. Verification failed.' });
    }

    res.json(certificate);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error or invalid certificate format.' });
  }
};

module.exports = {
  getMyCertificate,
  verifyCertificate
};
