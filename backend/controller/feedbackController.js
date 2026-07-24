const Feedback = require('../model/Feedback');
const Team = require('../model/Team');
const Project = require('../model/Project');
const User = require('../model/User');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');

// @desc    Get evaluations / marks feedback
// @route   GET /api/feedbacks
// @access  Private
const getFeedbacks = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Student') {
      const student = await User.findById(req.user._id);
      if (!student.teamId) {
        return res.json([]);
      }
      query.teamId = student.teamId;
    } else if (req.user.role === 'Mentor') {
      query.mentorId = req.user._id;
    }

    const feedbacks = await Feedback.find(query)
      .populate('projectId', 'title abstract')
      .populate('teamId', 'name')
      .populate('mentorId', 'name email department')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Evaluate team and submit marks & digital signature
// @route   POST /api/feedbacks
// @access  Private/Mentor
const createFeedback = async (req, res) => {
  const { projectId, teamId, marks, starRating, comments, digitalSignature } = req.body;

  try {
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if evaluation already exists for this team (we can support multiple evaluations/milestones or one final review. Let's make it milestone based or support updates).
    // In our schema, we can update or create a new one. Let's find if one exists and update it, otherwise create!
    let feedback = await Feedback.findOne({ teamId, projectId });

    if (feedback) {
      feedback.marks = marks;
      feedback.starRating = starRating;
      feedback.comments = comments;
      feedback.digitalSignature = digitalSignature;
      await feedback.save();
    } else {
      feedback = await Feedback.create({
        projectId,
        teamId,
        mentorId: req.user._id,
        marks,
        starRating,
        comments,
        digitalSignature
      });
    }

    // Notify student team
    const notifications = team.members.map(memberId => ({
      recipientId: memberId,
      message: `Your project evaluation has been published by your mentor: ${starRating} Stars. Total marks out of 60 recorded.`
    }));
    await Notification.insertMany(notifications);

    await logActivity(req.user._id, 'FEEDBACK_SUBMIT', `Submitted marks evaluation for team "${team.name}"`, req);
    res.status(201).json(feedback);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getFeedbacks,
  createFeedback
};
