const Team = require('../model/Team');
const User = require('../model/User');
const Project = require('../model/Project');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');

// @desc    Get current student's team details
// @route   GET /api/teams/my-team
// @access  Private
const getMyTeam = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(200).json({ hasTeam: false });
    }

    const team = await Team.findById(student.teamId)
      .populate('leaderId', 'name email registerNo')
      .populate('members', 'name email registerNo department year phone')
      .populate('mentorId', 'name email department')
      .populate('projectId');

    res.json({ hasTeam: true, team });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a new team
// @route   POST /api/teams
// @access  Private/Student
const createTeam = async (req, res) => {
  const { name } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ message: 'Team name is required' });
    }

    const teamExists = await Team.findOne({ name });
    if (teamExists) {
      return res.status(400).json({ message: 'Team name already taken' });
    }

    const student = await User.findById(req.user._id);
    if (student.teamId) {
      return res.status(400).json({ message: 'You are already in a team' });
    }

    const team = await Team.create({
      name,
      leaderId: req.user._id,
      members: [req.user._id],
      contributions: [{ studentId: req.user._id, percentage: 100 }]
    });

    student.teamId = team._id;
    await student.save();

    await logActivity(req.user._id, 'TEAM_CREATE', `Created team "${team.name}"`, req);
    res.status(201).json(team);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add member to team by Register Number
// @route   POST /api/teams/members
// @access  Private/Student (Leader only)
const addTeamMember = async (req, res) => {
  const { registerNo } = req.body;

  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'You must create a team first' });
    }

    const team = await Team.findById(student.teamId);
    if (team.leaderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can add members' });
    }

    const targetStudent = await User.findOne({ registerNo, role: 'Student' });
    if (!targetStudent) {
      return res.status(404).json({ message: 'Student with this Register Number not found' });
    }

    if (targetStudent.teamId) {
      return res.status(400).json({ message: 'Student is already in another team' });
    }

    // Add to members list
    team.members.push(targetStudent._id);
    
    // Distribute contribution percentages evenly by default
    const memberCount = team.members.length;
    const equalShare = Math.floor(100 / memberCount);
    
    team.contributions = team.members.map((memId) => ({
      studentId: memId,
      percentage: equalShare
    }));

    await team.save();

    targetStudent.teamId = team._id;
    await targetStudent.save();

    // Notify the added student
    await Notification.create({
      recipientId: targetStudent._id,
      message: `You have been added to team "${team.name}" by leader ${req.user.name}`
    });

    await logActivity(req.user._id, 'TEAM_MEMBER_ADD', `Added student ${targetStudent.name} to team "${team.name}"`, req);
    res.json(team);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Remove member from team
// @route   DELETE /api/teams/members/:id
// @access  Private/Student (Leader only)
const removeTeamMember = async (req, res) => {
  try {
    const leader = await User.findById(req.user._id);
    if (!leader.teamId) {
      return res.status(400).json({ message: 'Team not found' });
    }

    const team = await Team.findById(leader.teamId);
    if (team.leaderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can remove members' });
    }

    const targetId = req.params.id;
    if (targetId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Leader cannot leave or remove themselves. Delete/disband team instead' });
    }

    // Remove from team
    team.members = team.members.filter(m => m.toString() !== targetId);
    team.contributions = team.contributions.filter(c => c.studentId.toString() !== targetId);

    // Redistribute contribution percentages evenly
    const memberCount = team.members.length;
    if (memberCount > 0) {
      const equalShare = Math.floor(100 / memberCount);
      team.contributions = team.members.map((memId) => ({
        studentId: memId,
        percentage: equalShare
      }));
    }

    await team.save();

    // Clear user's teamId
    const targetStudent = await User.findById(targetId);
    if (targetStudent) {
      targetStudent.teamId = null;
      targetStudent.projectId = null;
      await targetStudent.save();

      await Notification.create({
        recipientId: targetStudent._id,
        message: `You were removed from team "${team.name}"`
      });
    }

    await logActivity(req.user._id, 'TEAM_MEMBER_REMOVE', `Removed student ${targetStudent?.name || targetId} from team "${team.name}"`, req);
    res.json(team);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update contribution percentages
// @route   PUT /api/teams/contributions
// @access  Private/Student (Leader only)
const updateContributions = async (req, res) => {
  const { contributions } = req.body; // Array of { studentId, percentage }

  try {
    const leader = await User.findById(req.user._id);
    const team = await Team.findById(leader.teamId);
    if (team.leaderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can update contribution percentages' });
    }

    // Validate that percentages add up to 100
    const total = contributions.reduce((sum, c) => sum + Number(c.percentage), 0);
    if (total !== 100) {
      return res.status(400).json({ message: `Total contributions must sum to 100%. Current sum: ${total}%` });
    }

    team.contributions = contributions;
    await team.save();

    await logActivity(req.user._id, 'TEAM_CONTRIBUTIONS_UPDATE', `Updated member contributions for team "${team.name}"`, req);
    res.json(team);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMyTeam,
  createTeam,
  addTeamMember,
  removeTeamMember,
  updateContributions
};
