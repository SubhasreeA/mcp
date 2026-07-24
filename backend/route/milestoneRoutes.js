const express = require('express');
const router = express.Router();
const {
  getMilestones,
  createMilestone,
  updateMilestone,
  deleteMilestone
} = require('../controller/milestoneController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getMilestones)
  .post(protect, authorize('Admin'), createMilestone);

router.route('/:id')
  .put(protect, authorize('Admin'), updateMilestone)
  .delete(protect, authorize('Admin'), deleteMilestone);

module.exports = router;
