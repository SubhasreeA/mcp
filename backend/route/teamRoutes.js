const express = require('express');
const router = express.Router();
const {
  getMyTeam,
  createTeam,
  addTeamMember,
  removeTeamMember,
  updateContributions
} = require('../controller/teamController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/my-team', getMyTeam);
router.post('/', createTeam);
router.post('/members', addTeamMember);
router.delete('/members/:id', removeTeamMember);
router.put('/contributions', updateContributions);

module.exports = router;
