const mongoose = require('mongoose');

const MilestoneSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: { type: Date, required: true },
  completionPercentage: { type: Number, default: 0 },
  lateSubmissionRules: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Milestone', MilestoneSchema);
