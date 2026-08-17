const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getMyDocuments,
  getAllDocuments,
  uploadDocument
} = require('../controller/documentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

// File validation limit: 25MB
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 }
});

router.route('/')
  .get(protect, authorize('Mentor', 'Admin'), getAllDocuments)
  .post(protect, authorize('Student'), upload.single('file'), uploadDocument);

router.get('/my-documents', protect, getMyDocuments);

module.exports = router;
