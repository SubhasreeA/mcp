const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
  getStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  importStudents
} = require('../controller/studentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Multer Config
const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (file.mimetype === 'text/csv' || ext === '.csv') {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

router.use(protect);
router.use(authorize('Admin'));

router.route('/')
  .get(getStudents)
  .post(addStudent);

router.route('/:id')
  .put(updateStudent)
  .delete(deleteStudent);

router.post('/import', upload.single('file'), importStudents);

module.exports = router;
