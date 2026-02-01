const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const authenticate = require('../middlewares/authenticate');
const { isAdmin } = require('../middlewares/authorize');
const { validate, validateParams } = require('../middlewares/validate');
const {
    createUserSchema,
    updateUserSchema,
    updatePasswordSchema,
    createSemesterSchema,
    updateSemesterSchema,
    createSubjectSchema,
    updateSubjectSchema,
    assignTeacherSchema,
    removeTeacherSchema,
    idParamSchema,
} = require('../validators/adminValidator');
const auditLog = require('../middleware/auditLogger');

/**
 * Admin Routes
 * Base path: /api/admin
 * All routes require admin authentication
 */

// Apply authentication and admin authorization to all routes
router.use(authenticate, isAdmin);

// ==================== DASHBOARD ====================
router.get('/stats', AdminController.getStats);

// ==================== USER MANAGEMENT ====================
router.get('/users', AdminController.getUsers);
router.get('/users/:id', validateParams(idParamSchema), AdminController.getUser);
router.post('/users', validate(createUserSchema), auditLog('Create User', 'User'), AdminController.createUser);
router.put('/users/:id', validateParams(idParamSchema), validate(updateUserSchema), auditLog('Update User', 'User'), AdminController.updateUser);
router.put('/users/:id/password', validateParams(idParamSchema), validate(updatePasswordSchema), auditLog('Update User Password', 'User'), AdminController.updateUserPassword);
router.delete('/users/:id', validateParams(idParamSchema), auditLog('Delete User', 'User'), AdminController.deleteUser);

// ==================== SEMESTER MANAGEMENT ====================
// ==================== SEMESTER MANAGEMENT ====================
router.get('/semesters', AdminController.getSemesters);
router.get('/semesters/:id', validateParams(idParamSchema), AdminController.getSemester);
router.post('/semesters', validate(createSemesterSchema), auditLog('Create Semester', 'Semester'), AdminController.createSemester);
router.put('/semesters/:id', validateParams(idParamSchema), validate(updateSemesterSchema), auditLog('Update Semester', 'Semester'), AdminController.updateSemester);
// router.delete('/semesters/:id', validateParams(idParamSchema), auditLog('Delete Semester', 'Semester'), AdminController.deleteSemester);

// ==================== SUBJECT MANAGEMENT ====================
router.get('/subjects', AdminController.getSubjects);
router.get('/subjects/:id', validateParams(idParamSchema), AdminController.getSubject);
router.post('/subjects', validate(createSubjectSchema), auditLog('Create Subject', 'Subject'), AdminController.createSubject);
router.put('/subjects/:id', validateParams(idParamSchema), validate(updateSubjectSchema), auditLog('Update Subject', 'Subject'), AdminController.updateSubject);
router.delete('/subjects/:id', validateParams(idParamSchema), auditLog('Delete Subject', 'Subject'), AdminController.deleteSubject);

// ==================== TEACHER-SEMESTER ASSIGNMENTS ====================
router.post('/teacher-semester', validate(assignTeacherSchema), auditLog('Assign Teacher', 'Teacher'), AdminController.assignTeacher);
router.delete('/teacher-semester', validate(removeTeacherSchema), auditLog('Remove Teacher', 'Teacher'), AdminController.removeTeacher);
router.get('/teachers/:id/semesters', validateParams(idParamSchema), AdminController.getTeacherSemesters);

// ==================== AUDIT LOGS ====================
router.get('/audit-logs', AdminController.getAuditLogs);

module.exports = router;
