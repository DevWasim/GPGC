const { AuthorizationError, NotFoundError } = require('../utils/errors');
const { Teacher, TeacherSemester } = require('../models');

/**
 * Role-Based Authorization Middleware
 * Checks if user has required role
 */

/**
 * Check if user is Admin
 */
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return next(new AuthorizationError('Admin access required'));
    }
    next();
};

/**
 * Check if user is Teacher
 */
const isTeacher = (req, res, next) => {
    if (req.user.role !== 'teacher') {
        return next(new AuthorizationError('Teacher access required'));
    }
    next();
};

/**
 * Check if user is Student
 */
const isStudent = (req, res, next) => {
    if (req.user.role !== 'student') {
        return next(new AuthorizationError('Student access required'));
    }
    next();
};

/**
 * Check if teacher has access to specified semester
 * Requires semesterId in params or body
 */
const checkTeacherSemesterAccess = async (req, res, next) => {
    try {
        // Get semester ID from params or body
        const semesterId = req.params.semesterId || req.body.semester_id;

        if (!semesterId) {
            return next(new AuthorizationError('Semester ID required'));
        }

        // Get teacher profile
        const teacher = await Teacher.findOne({
            where: { user_id: req.user.id },
        });

        if (!teacher) {
            return next(new NotFoundError('Teacher profile not found'));
        }

        // Check if teacher is assigned to this semester
        const assignment = await TeacherSemester.findOne({
            where: {
                teacher_id: teacher.id,
                semester_id: semesterId,
            },
        });

        if (!assignment) {
            return next(new AuthorizationError('You do not have access to this semester'));
        }

        // Attach teacher ID to request for later use
        req.teacherId = teacher.id;

        next();
    } catch (error) {
        next(error);
    }
};

/**
 * Check if user can access admin or teacher routes
 * Useful for endpoints that both admins and teachers can access
 */
const isAdminOrTeacher = (req, res, next) => {
    if (req.user.role !== 'admin' && req.user.role !== 'teacher') {
        return next(new AuthorizationError('Admin or Teacher access required'));
    }
    next();
};

module.exports = {
    isAdmin,
    isTeacher,
    isStudent,
    checkTeacherSemesterAccess,
    isAdminOrTeacher,
};
