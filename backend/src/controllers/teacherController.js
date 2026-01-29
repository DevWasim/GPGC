const TeacherService = require('../services/teacherService');
const ResponseHandler = require('../utils/responseHandler');
const { Teacher } = require('../models');

/**
 * Teacher Controller
 * Handles teacher-related HTTP requests
 */

// Helper to get teacher ID from user
const getTeacherId = async (userId) => {
    const teacher = await Teacher.findOne({ where: { user_id: userId } });
    if (!teacher) {
        throw new NotFoundError('Teacher profile not found');
    }
    return teacher.id;
};

class TeacherController {
    /**
     * Get assigned semesters
     * GET /api/teacher/semesters
     */
    static async getSemesters(req, res, next) {
        try {
            const semesters = await TeacherService.getAssignedSemesters(req.user.id);

            return ResponseHandler.success(
                res,
                { semesters },
                'Semesters retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get students in semester
     * GET /api/teacher/semesters/:semesterId/students
     */
    static async getSemesterStudents(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const students = await TeacherService.getSemesterStudents(
                teacherId,
                req.params.semesterId
            );

            return ResponseHandler.success(
                res,
                { students },
                'Students retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== ATTENDANCE ====================

    /**
     * Mark attendance
     * POST /api/teacher/attendance
     */
    static async markAttendance(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            await TeacherService.markAttendance(teacherId, req.body);

            return ResponseHandler.success(
                res,
                null,
                'Attendance marked successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get attendance records
     * GET /api/teacher/attendance
     */
    static async getAttendance(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const attendance = await TeacherService.getAttendance(teacherId, req.query);

            return ResponseHandler.success(
                res,
                { attendance },
                'Attendance retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== TESTS ====================

    /**
     * Create test
     * POST /api/teacher/tests
     */
    static async createTest(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const test = await TeacherService.createTest(teacherId, req.body);

            return ResponseHandler.success(
                res,
                { test },
                'Test created successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get all tests
     * GET /api/teacher/tests
     */
    static async getTests(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const tests = await TeacherService.getTests(teacherId, req.query);

            return ResponseHandler.success(
                res,
                { tests },
                'Tests retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get single test
     * GET /api/teacher/tests/:id
     */
    static async getTest(req, res, next) {
        try {
            const test = await TeacherService.getTestById(req.params.id);

            return ResponseHandler.success(
                res,
                { test },
                'Test retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update test
     * PUT /api/teacher/tests/:id
     */
    static async updateTest(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const test = await TeacherService.updateTest(
                teacherId,
                req.params.id,
                req.body
            );

            return ResponseHandler.success(
                res,
                { test },
                'Test updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete test
     * DELETE /api/teacher/tests/:id
     */
    static async deleteTest(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            await TeacherService.deleteTest(teacherId, req.params.id);

            return ResponseHandler.success(
                res,
                null,
                'Test deleted successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Grade test submissions
     * POST /api/teacher/tests/:id/grade
     */
    static async gradeTest(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            await TeacherService.gradeTestSubmissions(
                teacherId,
                req.params.id,
                req.body.submissions
            );

            return ResponseHandler.success(
                res,
                null,
                'Test graded successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== HOMEWORK ====================

    /**
     * Create homework
     * POST /api/teacher/homeworks
     */
    static async createHomework(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const homework = await TeacherService.createHomework(teacherId, req.body);

            return ResponseHandler.success(
                res,
                { homework },
                'Homework created successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get all homeworks
     * GET /api/teacher/homeworks
     */
    static async getHomeworks(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const homeworks = await TeacherService.getHomeworks(teacherId, req.query);

            return ResponseHandler.success(
                res,
                { homeworks },
                'Homeworks retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get single homework
     * GET /api/teacher/homeworks/:id
     */
    static async getHomework(req, res, next) {
        try {
            const homework = await TeacherService.getHomeworkById(req.params.id);

            return ResponseHandler.success(
                res,
                { homework },
                'Homework retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update homework
     * PUT /api/teacher/homeworks/:id
     */
    static async updateHomework(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const homework = await TeacherService.updateHomework(
                teacherId,
                req.params.id,
                req.body
            );

            return ResponseHandler.success(
                res,
                { homework },
                'Homework updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete homework
     * DELETE /api/teacher/homeworks/:id
     */
    static async deleteHomework(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            await TeacherService.deleteHomework(teacherId, req.params.id);

            return ResponseHandler.success(
                res,
                null,
                'Homework deleted successfully'
            );
        } catch (error) {
            next(error);
        }
    }
}

module.exports = TeacherController;
