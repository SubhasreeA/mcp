const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  abstract: { type: String, required: true },
  domain: { type: String, required: true },
  techStack: [{ type: String }],
  githubRepo: { type: String },
  proposalUrl: { type: String },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Under Review', 'Approved', 'In Progress', 'Completed'],
    default: 'Draft'
  }
}, { timestamps: true });

module.exports = mongoose.model('Project', ProjectSchema);
