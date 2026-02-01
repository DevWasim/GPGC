const express = require('express');
const router = express.Router();
const StudentController = require('../controllers/studentController');
const authenticate = require('../middlewares/authenticate');
const { isStudent } = require('../middlewares/authorize');
const { validate, validateParams } = require('../middlewares/validate');
const { chatUpload } = require('../middlewares/upload');
const {
    submitTestSchema,
    submitHomeworkSchema,
    idParamSchema,
} = require('../validators/studentValidator');

/**
 * Student Routes
 * Base path: /api/student
 * All routes require student authentication
 */

// Apply authentication and student authorization to all routes
router.use(authenticate, isStudent);

// Profile & Dashboard
router.get('/profile', StudentController.getProfile);
router.get('/dashboard', StudentController.getDashboard);

// ==================== ATTENDANCE ====================
router.get('/attendance', StudentController.getAttendance);

// ==================== TESTS ====================
router.get('/tests', StudentController.getTests);
router.get('/tests/:id', validateParams(idParamSchema), StudentController.getTest);
router.post('/tests/:id/submit', validateParams(idParamSchema), validate(submitTestSchema), StudentController.submitTest);

// ==================== HOMEWORK ====================
router.get('/homeworks', StudentController.getHomeworks);
router.get('/homeworks/:id', validateParams(idParamSchema), StudentController.getHomework);
router.post('/homeworks/:id/submit', validateParams(idParamSchema), validate(submitHomeworkSchema), StudentController.submitHomework);

// ==================== RESULTS ====================
router.get('/results', StudentController.getResults);

// ==================== CHAT ====================
router.get('/chat/teachers', StudentController.getChatTeachers);
router.get('/chat/history/:teacherUserId', StudentController.getChatHistory);
router.post('/chat/send', chatUpload.array('files', 5), StudentController.sendMessage);

module.exports = router;
