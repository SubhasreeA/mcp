const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  leaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  contributions: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    percentage: { type: Number, default: 0 }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Team', TeamSchema);
