const StudentService = require('../services/studentService');
const ResponseHandler = require('../utils/responseHandler');

/**
 * Student Controller
 * Handles student-related HTTP requests
 */

class StudentController {
    /**
     * Get student profile
     * GET /api/student/profile
     */
    static async getProfile(req, res, next) {
        try {
            const profile = await StudentService.getStudentProfile(req.user.id);

            return ResponseHandler.success(
                res,
                { profile },
                'Profile retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get student dashboard
     * GET /api/student/dashboard
     */
    static async getDashboard(req, res, next) {
        try {
            const dashboard = await StudentService.getDashboard(req.user.id);

            return ResponseHandler.success(
                res,
                dashboard,
                'Dashboard retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== ATTENDANCE ====================

    /**
     * Get attendance
     * GET /api/student/attendance
     */
    static async getAttendance(req, res, next) {
        try {
            const result = await StudentService.getAttendance(req.user.id, req.query);

            return ResponseHandler.success(
                res,
                result,
                'Attendance retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== TESTS ====================

    /**
     * Get all tests
     * GET /api/student/tests
     */
    static async getTests(req, res, next) {
        try {
            const tests = await StudentService.getTests(req.user.id);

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
     * GET /api/student/tests/:id
     */
    static async getTest(req, res, next) {
        try {
            const test = await StudentService.getTestById(req.user.id, req.params.id);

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
     * Submit test
     * POST /api/student/tests/:id/submit
     */
    static async submitTest(req, res, next) {
        try {
            const submission = await StudentService.submitTest(
                req.user.id,
                req.params.id,
                req.body
            );

            return ResponseHandler.success(
                res,
                { submission },
                'Test submitted successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== HOMEWORK ====================

    /**
     * Get all homeworks
     * GET /api/student/homeworks
     */
    static async getHomeworks(req, res, next) {
        try {
            const homeworks = await StudentService.getHomeworks(req.user.id);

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
     * GET /api/student/homeworks/:id
     */
    static async getHomework(req, res, next) {
        try {
            const homework = await StudentService.getHomeworkById(
                req.user.id,
                req.params.id
            );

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
     * Submit homework
     * POST /api/student/homeworks/:id/submit
     */
    static async submitHomework(req, res, next) {
        try {
            const submission = await StudentService.submitHomework(
                req.user.id,
                req.params.id,
                req.body
            );

            return ResponseHandler.success(
                res,
                { submission },
                'Homework submitted successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== RESULTS ====================

    /**
     * Get results
     * GET /api/student/results
     */
    static async getResults(req, res, next) {
        try {
            const results = await StudentService.getResults(req.user.id);

            return ResponseHandler.success(
                res,
                { results },
                'Results retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== CHAT ====================

    /**
     * Get teachers for chat
     * GET /api/student/chat/teachers
     */
    static async getChatTeachers(req, res, next) {
        try {
            const data = await StudentService.getChatTeachers(req.user.id);

            return ResponseHandler.success(
                res,
                data,
                'Teachers retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get chat history with a teacher
     * GET /api/student/chat/history/:teacherUserId
     */
    static async getChatHistory(req, res, next) {
        try {
            const messages = await StudentService.getChatHistory(
                req.user.id,
                parseInt(req.params.teacherUserId)
            );

            return ResponseHandler.success(
                res,
                { messages },
                'Chat history retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Send message to a teacher
     * POST /api/student/chat/send
     */
    static async sendMessage(req, res, next) {
        try {
            const { receiverId, message } = req.body;

            let fileInfo = null;
            if (req.files && req.files.length > 0) {
                const file = req.files[0];
                fileInfo = {
                    url: `/uploads/chat/${file.filename}`,
                    name: file.originalname,
                    type: file.mimetype,
                };
            }

            const chatMessage = await StudentService.sendMessage(
                req.user.id,
                parseInt(receiverId),
                message,
                fileInfo
            );

            return ResponseHandler.success(
                res,
                { message: chatMessage },
                'Message sent successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }
}

module.exports = StudentController;
