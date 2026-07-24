const AuditLog = require('../model/AuditLog');

const logActivity = async (userId, action, details, req) => {
  try {
    const ipAddress = req ? (req.headers['x-forwarded-for'] || req.socket.remoteAddress) : 'System';
    await AuditLog.create({
      userId,
      action,
      details,
      ipAddress
    });
  } catch (error) {
    console.error('Error logging audit activity:', error);
  }
};

module.exports = logActivity;
