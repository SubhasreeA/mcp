const Meeting = require('../model/Meeting');
const Team = require('../model/Team');
const User = require('../model/User');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');

// @desc    Get meetings for logged in user
// @route   GET /api/meetings
// @access  Private
const getMeetings = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Student') {
      const student = await User.findById(req.user._id);
      if (!student.teamId) {
        return res.json([]);
      }
      query.teamId = student.teamId;
    } else if (req.user.role === 'Mentor') {
      query.mentorId = req.user._id;
    }

    const meetings = await Meeting.find(query)
      .populate('mentorId', 'name email department')
      .populate('teamId', 'name')
      .populate('attendance.studentId', 'name registerNo')
      .sort({ dateTime: 1 });

    res.json(meetings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Schedule a meeting
// @route   POST /api/meetings
// @access  Private/Mentor
const scheduleMeeting = async (req, res) => {
  const { title, agenda, dateTime, teamId } = req.body;

  try {
    const team = await Team.findById(teamId);
    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Set initial attendance list based on team members
    const attendance = team.members.map(memberId => ({
      studentId: memberId,
      present: false
    }));

    const meeting = await Meeting.create({
      title,
      agenda,
      dateTime,
      mentorId: req.user._id,
      teamId,
      attendance,
      status: 'Scheduled'
    });

    // Notify all team members
    const notifications = team.members.map(memberId => ({
      recipientId: memberId,
      message: `New review meeting scheduled: "${meeting.title}" on ${new Date(meeting.dateTime).toLocaleString()}`
    }));
    await Notification.insertMany(notifications);

    await logActivity(req.user._id, 'MEETING_SCHEDULE', `Scheduled meeting "${meeting.title}" for team "${team.name}"`, req);
    res.status(201).json(meeting);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update meeting (record attendance, discussion notes, action items, status)
// @route   PUT /api/meetings/:id
// @access  Private/Mentor
const updateMeeting = async (req, res) => {
  const { status, discussionNotes, actionItems, attendance } = req.body;

  try {
    const meeting = await Meeting.findById(req.params.id).populate('teamId');
    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    meeting.status = status || meeting.status;
    meeting.discussionNotes = discussionNotes || meeting.discussionNotes;
    meeting.actionItems = actionItems || meeting.actionItems;
    if (attendance) {
      meeting.attendance = attendance;
    }

    const updated = await meeting.save();

    // Notify team
    const team = await Team.findById(meeting.teamId);
    if (team) {
      const notifications = team.members.map(memberId => ({
        recipientId: memberId,
        message: `Meeting details updated for: "${meeting.title}"`
      }));
      await Notification.insertMany(notifications);
    }

    await logActivity(req.user._id, 'MEETING_UPDATE', `Updated meeting "${meeting.title}"`, req);
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMeetings,
  scheduleMeeting,
  updateMeeting
};
