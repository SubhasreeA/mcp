const path = require('path');
const dotenv = require('dotenv');
// Load env vars from absolute path to prevent loading from root when run from workspace root
dotenv.config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const connectDB = require('./config/db');

const authRoutes = require('./route/authRoutes');
const notificationRoutes = require('./route/notificationRoutes');
const studentRoutes = require('./route/studentRoutes');
const mentorRoutes = require('./route/mentorRoutes');
const milestoneRoutes = require('./route/milestoneRoutes');
const auditRoutes = require('./route/auditRoutes');
const teamRoutes = require('./route/teamRoutes');
const projectRoutes = require('./route/projectRoutes');
const progressRoutes = require('./route/progressRoutes');
const documentRoutes = require('./route/documentRoutes');
const meetingRoutes = require('./route/meetingRoutes');
const feedbackRoutes = require('./route/feedbackRoutes');
const dashboardRoutes = require('./route/dashboardRoutes');
const certificateRoutes = require('./route/certificateRoutes');

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Ensure uploads/certificates subdirectory exists
const certsDir = path.join(uploadsDir, 'certificates');
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir);
}

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDir));

// Database connection
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/mentors', mentorRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/feedbacks', feedbackRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/certificates', certificateRoutes);

// Base route
app.get('/', (req, res) => {
  res.send('Project Progress Monitoring System API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
