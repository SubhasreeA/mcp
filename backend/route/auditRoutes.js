const express = require('express');
const router = express.Router();
const { getAuditLogs } = require('../controller/auditController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/', protect, authorize('Admin'), getAuditLogs);

module.exports = router;
