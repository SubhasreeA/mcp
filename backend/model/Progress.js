const mongoose = require('mongoose');

const ProgressSchema = new mongoose.Schema({
  weekNo: { type: Number, required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  tasksCompleted: { type: String, required: true },
  problemsFaced: { type: String },
  nextWeekPlan: { type: String },
  progressPercentage: { type: Number, required: true },
  githubCommits: { type: String },
  screenshots: [{ type: String }],
  status: {
    type: String,
    enum: ['Pending', 'Reviewed', 'Approved', 'Rework Required'],
    default: 'Pending'
  },
  mentorComments: { type: String },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Progress', ProgressSchema);
