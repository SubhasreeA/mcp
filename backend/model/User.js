const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Admin', 'Mentor', 'Student'], required: true },
  registerNo: { type: String, unique: true, sparse: true },
  department: { type: String },
  year: { type: String },
  phone: { type: String },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
