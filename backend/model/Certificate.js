const mongoose = require('mongoose');

const CertificateSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  projectTitle: {
    type: String,
    required: true
  },
  mentorName: {
    type: String,
    required: true
  },
  academicYear: {
    type: String,
    required: true
  },
  issueDate: {
    type: Date,
    default: Date.now
  },
  certificateUrl: {
    type: String,
    required: true
  },
  qrCode: {
    type: String,
    required: true
  },
  adminName: {
    type: String,
    default: 'Administrator'
  },
  status: {
    type: String,
    enum: ['Verified', 'Revoked'],
    default: 'Verified'
  }
}, { timestamps: true });

module.exports = mongoose.model('Certificate', CertificateSchema);
