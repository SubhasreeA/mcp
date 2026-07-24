const express = require('express');
const router = express.Router();
const { getFeedbacks, createFeedback } = require('../controller/feedbackController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getFeedbacks)
  .post(protect, authorize('Mentor'), createFeedback);

module.exports = router;
