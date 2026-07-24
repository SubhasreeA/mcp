const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['Proposal', 'Literature Survey', 'PPT', 'Interim Report', 'Final Report', 'Source Code ZIP', 'Demo Video'],
    required: true
  },
  fileUrl: { type: String, required: true },
  version: { type: Number, default: 1 },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Document', DocumentSchema);
