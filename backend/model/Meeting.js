const mongoose = require('mongoose');

const MeetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  agenda: { type: String, required: true },
  dateTime: { type: Date, required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  attendance: [{
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    present: { type: Boolean, default: false }
  }],
  discussionNotes: { type: String },
  actionItems: [{ type: String }],
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Rescheduled', 'Cancelled'],
    default: 'Scheduled'
  }
}, { timestamps: true });

module.exports = mongoose.model('Meeting', MeetingSchema);
