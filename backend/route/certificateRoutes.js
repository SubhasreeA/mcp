const express = require('express');
const router = express.Router();
const { getMyCertificate, verifyCertificate } = require('../controller/certificateController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get currently logged-in student's certificate
router.get('/my-certificate', protect, authorize('Student'), getMyCertificate);

// Public verification route
router.get('/verify/:id', verifyCertificate);

module.exports = router;
