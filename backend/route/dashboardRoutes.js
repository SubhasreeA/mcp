const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const { getStudentDashboard, getMentorDashboard, getAdminDashboard } = require('../controller/dashboardController');

router.get('/student', protect, authorize('Student'), getStudentDashboard);
router.get('/mentor', protect, authorize('Mentor'), getMentorDashboard);
router.get('/admin', protect, authorize('Admin'), getAdminDashboard);

module.exports = router;
