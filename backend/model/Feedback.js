const mongoose = require('mongoose');

const FeedbackSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  marks: {
    technicalProgress: { type: Number, default: 0 },
    documentation: { type: Number, default: 0 },
    communication: { type: Number, default: 0 },
    innovation: { type: Number, default: 0 },
    codeQuality: { type: Number, default: 0 }
  },
  starRating: { type: Number, default: 0 },
  comments: { type: String },
  digitalSignature: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', FeedbackSchema);
