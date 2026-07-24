const express = require('express');
const router = express.Router();
const {
  getMyProgress,
  submitProgress,
  getReviewQueue,
  reviewProgress
} = require('../controller/progressController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my-progress', protect, getMyProgress);
router.post('/', protect, authorize('Student'), submitProgress);
router.get('/review-queue', protect, authorize('Mentor'), getReviewQueue);
router.put('/:id/review', protect, authorize('Mentor'), reviewProgress);

module.exports = router;
