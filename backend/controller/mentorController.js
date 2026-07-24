const User = require('../model/User');
const Team = require('../model/Team');
const Project = require('../model/Project');
const bcrypt = require('bcryptjs');
const logActivity = require('../utils/auditLogger');

// @desc    Get active mentors that students may select for a project
// @route   GET /api/mentors/available
// @access  Private/Student
const getAvailableMentors = async (req, res) => {
  try {
    const mentors = await User.find({ role: 'Mentor', status: 'Active' })
      .select('name email department status');
    res.json(mentors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all mentors with workload details
// @route   GET /api/mentors
// @access  Private/Admin
const getMentors = async (req, res) => {
  try {
    const { search, department } = req.query;
    let query = { role: 'Mentor' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) {
      query.department = department;
    }

    const mentors = await User.find(query).select('-password');
    
    // Calculate workload for each mentor (count of teams assigned to them)
    const mentorsWithWorkload = await Promise.all(
      mentors.map(async (mentor) => {
        const teamCount = await Team.countDocuments({ mentorId: mentor._id });
        return {
          ...mentor.toObject(),
          workload: teamCount
        };
      })
    );

    res.json(mentorsWithWorkload);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add a single mentor
// @route   POST /api/mentors
// @access  Private/Admin
const addMentor = async (req, res) => {
  const { name, email, password, department, phone } = req.body;

  try {
    const emailExists = await User.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password || 'password123', salt);

    const mentor = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'Mentor',
      department,
      phone
    });

    await logActivity(req.user._id, 'MENTOR_ADD', `Added mentor ${mentor.name} (${mentor.department})`, req);
    res.status(201).json(mentor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a mentor
// @route   PUT /api/mentors/:id
// @access  Private/Admin
const updateMentor = async (req, res) => {
  try {
    const mentor = await User.findById(req.params.id);
    if (!mentor || mentor.role !== 'Mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }

    mentor.name = req.body.name || mentor.name;
    mentor.email = req.body.email || mentor.email;
    mentor.department = req.body.department || mentor.department;
    mentor.phone = req.body.phone || mentor.phone;
    mentor.status = req.body.status || mentor.status;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      mentor.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedMentor = await mentor.save();
    await logActivity(req.user._id, 'MENTOR_UPDATE', `Updated mentor ${mentor.name}`, req);
    res.json(updatedMentor);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a mentor
// @route   DELETE /api/mentors/:id
// @access  Private/Admin
const deleteMentor = async (req, res) => {
  try {
    const mentor = await User.findById(req.params.id);
    if (!mentor || mentor.role !== 'Mentor') {
      return res.status(404).json({ message: 'Mentor not found' });
    }

    await User.findByIdAndDelete(req.params.id);
    
    // Keep both team and project assignment records consistent.
    await Team.updateMany({ mentorId: req.params.id }, { $set: { mentorId: null } });
    await Project.updateMany({ mentorId: req.params.id }, { $set: { mentorId: null } });

    await logActivity(req.user._id, 'MENTOR_DELETE', `Deleted mentor ${mentor.name}`, req);
    res.json({ message: 'Mentor removed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Auto Allocation of mentors to unallocated teams
// @route   POST /api/mentors/allocate
// @access  Private/Admin
const autoAllocateMentors = async (req, res) => {
  try {
    // 1. Fetch unassigned teams
    const unassignedTeams = await Team.find({ mentorId: null });
    if (unassignedTeams.length === 0) {
      return res.json({ message: 'No unassigned teams to allocate' });
    }

    // 2. Fetch all mentors
    const mentors = await User.find({ role: 'Mentor', status: 'Active' });
    if (mentors.length === 0) {
      return res.status(400).json({ message: 'No active mentors available for allocation' });
    }

    // 3. Build workload map
    const workloads = [];
    for (const mentor of mentors) {
      const count = await Team.countDocuments({ mentorId: mentor._id });
      workloads.push({ mentorId: mentor._id, name: mentor.name, count });
    }

    // 4. Allocate unassigned teams to lowest-workload mentors
    const allocations = [];
    for (const team of unassignedTeams) {
      // Sort workloads ascendingly
      workloads.sort((a, b) => a.count - b.count);
      
      const targetMentor = workloads[0];
      
      team.mentorId = targetMentor.mentorId;
      await team.save();
      // Project pages and mentor workspaces use Project.mentorId, while team
      // pages use Team.mentorId. Auto-allocation must update both records.
      await Project.updateOne(
        { teamId: team._id },
        { $set: { mentorId: targetMentor.mentorId } }
      );

      // Update local workload map
      targetMentor.count++;
      
      allocations.push({
        teamName: team.name,
        mentorName: targetMentor.name
      });
    }

    await logActivity(req.user._id, 'AUTO_ALLOCATION', `Auto-allocated ${unassignedTeams.length} teams among mentors`, req);
    res.json({
      message: `Successfully allocated ${unassignedTeams.length} teams.`,
      allocations
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error during auto allocation' });
  }
};

module.exports = {
  getAvailableMentors,
  getMentors,
  addMentor,
  updateMentor,
  deleteMentor,
  autoAllocateMentors
};
