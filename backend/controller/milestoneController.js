const Milestone = require('../model/Milestone');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');
const User = require('../model/User');

// @desc    Get all milestones
// @route   GET /api/milestones
// @access  Private
const getMilestones = async (req, res) => {
  try {
    const milestones = await Milestone.find().sort({ dueDate: 1 });
    res.json(milestones);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create a milestone
// @route   POST /api/milestones
// @access  Private/Admin
const createMilestone = async (req, res) => {
  const { title, dueDate, completionPercentage, lateSubmissionRules } = req.body;

  try {
    const milestone = await Milestone.create({
      title,
      dueDate,
      completionPercentage: completionPercentage || 0,
      lateSubmissionRules
    });

    await logActivity(req.user._id, 'MILESTONE_CREATE', `Created milestone ${milestone.title}`, req);

    // Broadcast notification to all active students & mentors
    const users = await User.find({ role: { $in: ['Student', 'Mentor'] }, status: 'Active' });
    const notifications = users.map(u => ({
      recipientId: u._id,
      message: `New milestone deadline created: "${milestone.title}" due on ${new Date(milestone.dueDate).toLocaleDateString()}`
    }));
    await Notification.insertMany(notifications);

    res.status(201).json(milestone);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update a milestone
// @route   PUT /api/milestones/:id
// @access  Private/Admin
const updateMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id);
    if (!milestone) {
      return res.status(404).json({ message: 'Milestone not found' });
    }

    milestone.title = req.body.title || milestone.title;
    milestone.dueDate = req.body.dueDate || milestone.dueDate;
    milestone.completionPercentage = req.body.completionPercentage !== undefined ? req.body.completionPercentage : milestone.completionPercentage;
    milestone.lateSubmissionRules = req.body.lateSubmissionRules || milestone.lateSubmissionRules;

    const updated = await milestone.save();
    await logActivity(req.user._id, 'MILESTONE_UPDATE', `Updated milestone ${milestone.title}`, req);

    // Notify users
    const users = await User.find({ role: { $in: ['Student', 'Mentor'] }, status: 'Active' });
    const notifications = users.map(u => ({
      recipientId: u._id,
      message: `Milestone updated: "${milestone.title}" due date changed to ${new Date(milestone.dueDate).toLocaleDateString()}`
    }));
    await Notification.insertMany(notifications);

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a milestone
// @route   DELETE /api/milestones/:id
// @access  Private/Admin
const deleteMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findById(req.params.id);
    if (!milestone) {
      return res.status(404).json({ message: 'Milestone not found' });
    }

    await Milestone.findByIdAndDelete(req.params.id);
    await logActivity(req.user._id, 'MILESTONE_DELETE', `Deleted milestone ${milestone.title}`, req);
    res.json({ message: 'Milestone deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone
};
