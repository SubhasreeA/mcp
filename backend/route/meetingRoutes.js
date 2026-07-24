const express = require('express');
const router = express.Router();
const { getMeetings, scheduleMeeting, updateMeeting } = require('../controller/meetingController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getMeetings)
  .post(protect, authorize('Mentor'), scheduleMeeting);

router.route('/:id')
  .put(protect, authorize('Mentor'), updateMeeting);

module.exports = router;
