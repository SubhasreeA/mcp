const express = require('express');
const router = express.Router();
const {
  registerProject,
  getMyProject,
  getAllProjects,
  updateProjectStatus
} = require('../controller/projectController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('Mentor', 'Admin'), getAllProjects)
  .post(protect, registerProject);

router.get('/my-project', protect, getMyProject);
router.put('/:id/status', protect, authorize('Mentor', 'Admin'), updateProjectStatus);

module.exports = router;
