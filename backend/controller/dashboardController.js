const User = require('../model/User');
const Team = require('../model/Team');
const Project = require('../model/Project');
const Progress = require('../model/Progress');
const Meeting = require('../model/Meeting');
const AuditLog = require('../model/AuditLog');

const getStudentDashboard = async (req, res) => {
  try {
    const student = await User.findById(req.user._id).select('teamId projectId');
    const project = student?.projectId
      ? await Project.findById(student.projectId).select('title abstract status')
      : null;
    const progress = student?.teamId
      ? await Progress.find({ teamId: student.teamId }).sort({ weekNo: -1, createdAt: -1 }).limit(1)
      : [];
    res.json({ project, latestProgress: progress[0] || null, overallCompletion: progress[0]?.progressPercentage || 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load student dashboard' });
  }
};

const getMentorDashboard = async (req, res) => {
  try {
    const teams = await Team.find({ mentorId: req.user._id }).select('_id');
    const teamIds = teams.map((team) => team._id);
    const [pendingReviews, upcomingMeetings, reviewQueue] = await Promise.all([
      Progress.countDocuments({ teamId: { $in: teamIds }, status: 'Pending' }),
      Meeting.countDocuments({ mentorId: req.user._id, dateTime: { $gte: new Date() }, status: 'Scheduled' }),
      Progress.find({ teamId: { $in: teamIds }, status: 'Pending' }).populate('teamId', 'name').sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({ assignedTeams: teamIds.length, pendingReviews, upcomingMeetings, reviewQueue });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load mentor dashboard' });
  }
};

const getAdminDashboard = async (req, res) => {
  try {
    const [totalStudents, totalMentors, totalTeams, totalProjects, recentActivity] = await Promise.all([
      User.countDocuments({ role: 'Student' }),
      User.countDocuments({ role: 'Mentor' }),
      Team.countDocuments(),
      Project.countDocuments(),
      AuditLog.find().populate('userId', 'name').sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({ totalStudents, totalMentors, totalTeams, totalProjects, recentActivity });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load admin dashboard' });
  }
};

module.exports = { getStudentDashboard, getMentorDashboard, getAdminDashboard };
