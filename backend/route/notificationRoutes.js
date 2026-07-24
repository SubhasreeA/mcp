const express = require('express');
const router = express.Router();
const { getNotifications, markAllRead } = require('../controller/notificationController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getNotifications);
router.put('/read', protect, markAllRead);

module.exports = router;
