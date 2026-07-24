const Document = require('../model/Document');
const Team = require('../model/Team');
const User = require('../model/User');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');

// @desc    Get deliverables for current student's team
// @route   GET /api/documents/my-documents
// @access  Private
const getMyDocuments = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'No team found' });
    }

    const documents = await Document.find({ teamId: student.teamId })
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all documents
// @route   GET /api/documents
// @access  Private/Mentor/Admin
const getAllDocuments = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Mentor') {
      const teams = await Team.find({ mentorId: req.user._id });
      const teamIds = teams.map(t => t._id);
      query = { teamId: { $in: teamIds } };
    }

    const documents = await Document.find(query)
      .populate('teamId', 'name')
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(documents);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Upload team document deliverable
// @route   POST /api/documents
// @access  Private/Student
const uploadDocument = async (req, res) => {
  const { type } = req.body;

  if (!req.file) {
    return res.status(400).json({ message: 'Please select a file to upload' });
  }

  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'You must be in a team to upload deliverables' });
    }

    const team = await Team.findById(student.teamId);

    // Duplicate/Version detection
    // If a document of the same type already exists for this team, increment version
    const existingDocs = await Document.find({ teamId: team._id, type }).sort({ version: -1 });
    let nextVersion = 1;
    if (existingDocs.length > 0) {
      nextVersion = existingDocs[0].version + 1;
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    const doc = await Document.create({
      name: req.file.originalname,
      type,
      fileUrl,
      version: nextVersion,
      teamId: team._id,
      uploadedBy: req.user._id
    });

    // Notify mentor
    if (team.mentorId) {
      await Notification.create({
        recipientId: team.mentorId,
        message: `Team "${team.name}" uploaded a new version of: "${type}"`
      });
    }

    await logActivity(req.user._id, 'FILE_UPLOAD', `Uploaded document "${doc.name}" (Type: ${type}, Version: ${nextVersion})`, req);
    res.status(201).json(doc);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMyDocuments,
  getAllDocuments,
  uploadDocument
};
