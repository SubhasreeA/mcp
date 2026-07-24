const Progress = require('../model/Progress');
const Team = require('../model/Team');
const User = require('../model/User');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');

// @desc    Get weekly progress submissions for current student's team
// @route   GET /api/progress/my-progress
// @access  Private
const getMyProgress = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'No team found' });
    }

    const updates = await Progress.find({ teamId: student.teamId })
      .populate('submittedBy', 'name email')
      .sort({ weekNo: -1 });
    res.json(updates);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Submit weekly progress report
// @route   POST /api/progress
// @access  Private/Student
const submitProgress = async (req, res) => {
  const { weekNo, tasksCompleted, problemsFaced, nextWeekPlan, progressPercentage, githubCommits, screenshots } = req.body;

  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'You must join a team to submit updates' });
    }

    const team = await Team.findById(student.teamId);

    // Check if weekNo report already exists for this team
    const exists = await Progress.findOne({ teamId: team._id, weekNo });
    if (exists) {
      return res.status(400).json({ message: `Week ${weekNo} progress report already submitted.` });
    }

    const progress = await Progress.create({
      weekNo,
      teamId: team._id,
      tasksCompleted,
      problemsFaced,
      nextWeekPlan,
      progressPercentage,
      githubCommits,
      screenshots: screenshots || [],
      submittedBy: req.user._id,
      status: 'Pending'
    });

    // Notify assigned mentor
    if (team.mentorId) {
      await Notification.create({
        recipientId: team.mentorId,
        message: `Team "${team.name}" submitted Week ${weekNo} progress update`
      });
    }

    await logActivity(req.user._id, 'PROGRESS_SUBMIT', `Submitted Week ${weekNo} update for team "${team.name}"`, req);
    res.status(201).json(progress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get review queue (unreviewed progress reports) for Mentor
// @route   GET /api/progress/review-queue
// @access  Private/Mentor
const getReviewQueue = async (req, res) => {
  try {
    // Find teams assigned to this mentor
    const teams = await Team.find({ mentorId: req.user._id });
    const teamIds = teams.map(t => t._id);

    const queue = await Progress.find({ teamId: { $in: teamIds } })
      .populate('teamId')
      .populate('submittedBy', 'name email registerNo')
      .sort({ createdAt: -1 });
    res.json(queue);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Review weekly progress report
// @route   PUT /api/progress/:id/review
// @access  Private/Mentor
const reviewProgress = async (req, res) => {
  const { status, mentorComments } = req.body;

  try {
    const progress = await Progress.findById(req.params.id).populate('teamId');
    if (!progress) {
      return res.status(404).json({ message: 'Progress record not found' });
    }

    progress.status = status;
    progress.mentorComments = mentorComments;
    await progress.save();

    // Send notifications to all members of the team
    const team = await Team.findById(progress.teamId);
    if (team) {
      const notifications = team.members.map(memId => ({
        recipientId: memId,
        message: `Your Week ${progress.weekNo} progress has been reviewed: Status is "${status}"`
      }));
      await Notification.insertMany(notifications);
    }

    await logActivity(req.user._id, 'PROGRESS_REVIEW', `Reviewed Week ${progress.weekNo} update for team "${team?.name}"`, req);
    res.json(progress);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMyProgress,
  submitProgress,
  getReviewQueue,
  reviewProgress
};
