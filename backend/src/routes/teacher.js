const express = require('express');
const router = express.Router();
const TeacherController = require('../controllers/teacherController');
const authenticate = require('../middlewares/authenticate');
const { isTeacher } = require('../middlewares/authorize');
const { validate, validateParams } = require('../middlewares/validate');
const {
    markAttendanceSchema,
    createTestSchema,
    updateTestSchema,
    gradeTestSchema,
    createHomeworkSchema,
    updateHomeworkSchema,
    idParamSchema,
    semesterIdParamSchema,
} = require('../validators/teacherValidator');

/**
 * Teacher Routes
 * Base path: /api/teacher
 * All routes require teacher authentication
 */

// Apply authentication and teacher authorization to all routes
router.use(authenticate, isTeacher);

// Semesters
router.get('/semesters', TeacherController.getSemesters);
router.get('/semesters/:semesterId/students', validateParams(semesterIdParamSchema), TeacherController.getSemesterStudents);

// ==================== ATTENDANCE ====================
router.post('/attendance', validate(markAttendanceSchema), TeacherController.markAttendance);
router.get('/attendance', TeacherController.getAttendance);

// ==================== TESTS ====================
router.post('/tests', validate(createTestSchema), TeacherController.createTest);
router.get('/tests', TeacherController.getTests);
router.get('/tests/:id', validateParams(idParamSchema), TeacherController.getTest);
router.put('/tests/:id', validateParams(idParamSchema), validate(updateTestSchema), TeacherController.updateTest);
router.delete('/tests/:id', validateParams(idParamSchema), TeacherController.deleteTest);
router.post('/tests/:id/grade', validateParams(idParamSchema), validate(gradeTestSchema), TeacherController.gradeTest);

// ==================== HOMEWORK ====================
router.post('/homeworks', validate(createHomeworkSchema), TeacherController.createHomework);
router.get('/homeworks', TeacherController.getHomeworks);
router.get('/homeworks/:id', validateParams(idParamSchema), TeacherController.getHomework);
router.put('/homeworks/:id', validateParams(idParamSchema), validate(updateHomeworkSchema), TeacherController.updateHomework);
router.delete('/homeworks/:id', validateParams(idParamSchema), TeacherController.deleteHomework);

module.exports = router;
