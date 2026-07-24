const express = require('express');
const router = express.Router();
const {
  getAvailableMentors,
  getMentors,
  addMentor,
  updateMentor,
  deleteMentor,
  autoAllocateMentors
} = require('../controller/mentorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/available', protect, authorize('Student'), getAvailableMentors);

router.use(protect);
router.use(authorize('Admin'));

router.route('/')
  .get(getMentors)
  .post(addMentor);

router.route('/:id')
  .put(updateMentor)
  .delete(deleteMentor);

router.post('/allocate', autoAllocateMentors);

module.exports = router;
