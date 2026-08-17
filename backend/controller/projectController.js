const Project = require('../model/Project');
const Team = require('../model/Team');
const User = require('../model/User');
const logActivity = require('../utils/auditLogger');
const Notification = require('../model/Notification');
const Certificate = require('../model/Certificate');
const generateCertificatePDF = require('../utils/certificateGenerator');
const path = require('path');

// @desc    Register a new project
// @route   POST /api/projects
// @access  Private/Student (Leader only)
const registerProject = async (req, res) => {
  const { title, abstract, domain, techStack, githubRepo, mentorId } = req.body;

  try {
    const student = await User.findById(req.user._id);
    if (!student.teamId) {
      return res.status(400).json({ message: 'You must create or join a team first' });
    }

    const team = await Team.findById(student.teamId);
    if (team.leaderId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the team leader can register the project' });
    }

    if (team.projectId) {
      return res.status(400).json({ message: 'Your team already has a registered project' });
    }

    // Create the project in Submitted state by default (or Draft if preferred, let's go with Submitted as it triggers Review)
    const project = await Project.create({
      title,
      abstract,
      domain,
      techStack: Array.isArray(techStack) ? techStack : techStack.split(',').map(s => s.trim()),
      githubRepo,
      mentorId: mentorId || null,
      teamId: team._id,
      status: 'Submitted'
    });

    // Link project to team
    team.projectId = project._id;
    if (mentorId) {
      team.mentorId = mentorId;
    }
    await team.save();

    // Link project to all team members' profiles
    await User.updateMany({ teamId: team._id }, { $set: { projectId: project._id } });

    // Notify selected mentor
    if (mentorId) {
      await Notification.create({
        recipientId: mentorId,
        message: `Team "${team.name}" has requested you as mentor for their project: "${project.title}"`
      });
    }

    await logActivity(req.user._id, 'PROJECT_REGISTER', `Registered project "${project.title}" for team "${team.name}"`, req);
    res.status(201).json(project);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get project details for current user
// @route   GET /api/projects/my-project
// @access  Private
const getMyProject = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);
    if (!student.projectId) {
      return res.status(404).json({ message: 'No project registered' });
    }

    const project = await Project.findById(student.projectId)
      .populate('mentorId', 'name email department')
      .populate('teamId');
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private/Mentor/Admin
const getAllProjects = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Mentor') {
      // Mentor sees their assigned projects
      query.mentorId = req.user._id;
    }

    const projects = await Project.find(query)
      .populate('mentorId', 'name email department')
      .populate('teamId');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update project status (Under Review -> Approved etc.)
// @route   PUT /api/projects/:id/status
// @access  Private/Mentor/Admin
const updateProjectStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.status = status;
    await project.save();

    // Notify all members of the team
    const team = await Team.findById(project.teamId);
    if (team) {
      const notifications = team.members.map((memId) => ({
        recipientId: memId,
        message: `Your project "${project.title}" status has been updated to "${status}"`
      }));
      await Notification.insertMany(notifications);

      // Auto-generate certificates if status is set to Completed
      if (status === 'Completed') {
        try {
          // Fetch mentor details
          let mentorName = 'Faculty Advisor';
          if (project.mentorId) {
            const mentor = await User.findById(project.mentorId);
            if (mentor) {
              mentorName = mentor.name;
            }
          } else if (team.mentorId) {
            const mentor = await User.findById(team.mentorId);
            if (mentor) {
              mentorName = mentor.name;
            }
          }

          // Determine Academic Year dynamically
          const today = new Date();
          const currentYear = today.getFullYear();
          const currentMonth = today.getMonth();
          const academicYear = currentMonth >= 5 
            ? `${currentYear}-${currentYear + 1}`
            : `${currentYear - 1}-${currentYear}`;

          const formattedDate = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;

          // Fetch team members (students)
          const members = await User.find({ _id: { $in: team.members } });
          
          for (const member of members) {
            // Check if certificate already exists
            let cert = await Certificate.findOne({ studentId: member._id, projectId: project._id });
            
            if (!cert) {
              cert = new Certificate({
                studentId: member._id,
                projectId: project._id,
                projectTitle: project.title,
                mentorName,
                academicYear,
                certificateUrl: 'temp',
                qrCode: 'temp'
              });
              await cert.save();
            }

            const filename = `certificate_${member._id}_${project._id}.pdf`;
            const outputPath = path.join(__dirname, '..', 'uploads', 'certificates', filename);
            const verifyUrl = `http://localhost:5173/verify-certificate/${cert._id}`;

            await generateCertificatePDF({
              studentName: member.name,
              registerNo: member.registerNo,
              projectTitle: project.title,
              mentorName,
              academicYear,
              issueDate: formattedDate,
              verifyUrl,
              outputPath
            });

            cert.certificateUrl = `/uploads/certificates/${filename}`;
            cert.qrCode = cert._id.toString();
            await cert.save();

            // Send notification for certificate ready
            await Notification.create({
              recipientId: member._id,
              message: `Your Project Completion Certificate for "${project.title}" has been generated! You can download it from your dashboard or profile.`
            });
          }
        } catch (certError) {
          console.error('Error generating certificate:', certError);
        }
      }
    }

    await logActivity(req.user._id, 'PROJECT_STATUS_UPDATE', `Updated project "${project.title}" status to "${status}"`, req);
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  registerProject,
  getMyProject,
  getAllProjects,
  updateProjectStatus
};
