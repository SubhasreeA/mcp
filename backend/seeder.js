const path = require('path');
const dotenv = require('dotenv');
// Load env vars from absolute path to prevent loading from root when run from workspace root
dotenv.config({ path: path.join(__dirname, '.env') });

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./model/User');
const Team = require('./model/Team');
const Project = require('./model/Project');
const Progress = require('./model/Progress');
const Document = require('./model/Document');
const Meeting = require('./model/Meeting');
const Feedback = require('./model/Feedback');
const Milestone = require('./model/Milestone');
const Notification = require('./model/Notification');
const AuditLog = require('./model/AuditLog');

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/mcp';

const seedData = async () => {
  try {
    // Connect to database
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Team.deleteMany({});
    await Project.deleteMany({});
    await Progress.deleteMany({});
    await Document.deleteMany({});
    await Meeting.deleteMany({});
    await Feedback.deleteMany({});
    await Milestone.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});
    console.log('Cleared existing collections.');

    // Hash passwords
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('admin123', salt);
    const mentorPassword = await bcrypt.hash('mentor123', salt);
    const studentPassword = await bcrypt.hash('student123', salt);

    // Create users
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@mcp.com',
      password: adminPassword,
      role: 'Admin',
      phone: '9876543210',
      status: 'Active'
    });

    const mentor1 = await User.create({
      name: 'Dr. Alan Turing',
      email: 'alan@mcp.com',
      password: mentorPassword,
      role: 'Mentor',
      department: 'Computer Science',
      phone: '9876543211',
      status: 'Active'
    });

    const mentor2 = await User.create({
      name: 'Dr. Ada Lovelace',
      email: 'ada@mcp.com',
      password: mentorPassword,
      role: 'Mentor',
      department: 'Computer Science',
      phone: '9876543212',
      status: 'Active'
    });

    const student1 = await User.create({
      name: 'John Doe',
      email: 'john@mcp.com',
      password: studentPassword,
      role: 'Student',
      registerNo: 'STU001',
      department: 'Computer Science',
      year: '3rd Year',
      phone: '9876543213',
      status: 'Active'
    });

    const student2 = await User.create({
      name: 'Jane Smith',
      email: 'jane@mcp.com',
      password: studentPassword,
      role: 'Student',
      registerNo: 'STU002',
      department: 'Computer Science',
      year: '3rd Year',
      phone: '9876543214',
      status: 'Active'
    });

    const student3 = await User.create({
      name: 'Bob Johnson',
      email: 'bob@mcp.com',
      password: studentPassword,
      role: 'Student',
      registerNo: 'STU003',
      department: 'Computer Science',
      year: '3rd Year',
      phone: '9876543215',
      status: 'Active'
    });

    const student4 = await User.create({
      name: 'Alice Brown',
      email: 'alice@mcp.com',
      password: studentPassword,
      role: 'Student',
      registerNo: 'STU004',
      department: 'Information Technology',
      year: '4th Year',
      phone: '9876543216',
      status: 'Active'
    });

    console.log('Seeded users successfully.');

    // Seed Milestones
    await Milestone.create([
      {
        title: 'Proposal Abstract Submission',
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
        completionPercentage: 10,
        lateSubmissionRules: '10% deduction per day delay.'
      },
      {
        title: 'Literature Survey & Design',
        dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
        completionPercentage: 30,
        lateSubmissionRules: 'Reject if delayed more than 3 days.'
      },
      {
        title: 'Mid-Term Progress Review',
        dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
        completionPercentage: 60,
        lateSubmissionRules: 'No extensions permitted.'
      },
      {
        title: 'Final Implementation & Defense',
        dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        completionPercentage: 100,
        lateSubmissionRules: 'Late submission results in incomplete grade.'
      }
    ]);

    console.log('Seeded academic milestones successfully.');

    mongoose.connection.close();
    console.log('Database seeding completed successfully! Connection closed.');
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
