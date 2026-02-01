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
     * Get dashboard stats
     * GET /api/teacher/dashboard
     */
    static async getDashboardStats(req, res, next) {
        try {
            const stats = await TeacherService.getDashboardStats(req.user.id);

            return ResponseHandler.success(
                res,
                stats,
                'Dashboard stats retrieved successfully'
            );
        } catch (error) {
            console.error('Error in getDashboardStats:', error);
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

    /**
     * Get subjects in semester
     * GET /api/teacher/semesters/:semesterId/subjects
     */
    static async getSemesterSubjects(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const subjects = await TeacherService.getSemesterSubjects(
                teacherId,
                req.params.semesterId
            );

            return ResponseHandler.success(
                res,
                { subjects },
                'Subjects retrieved successfully'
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



    /**
     * Download attendance report CSV
     * GET /api/teacher/attendance/report
     */
    static async getAttendanceReport(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const csvData = await TeacherService.generateAttendanceReport(teacherId, req.query);

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=attendance_report_${Date.now()}.csv`);
            res.status(200).send(csvData);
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
                'Homework deleted successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get marks for a subject
     * GET /api/teacher/marks
     */
    static async getMarks(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            const { semester_id, subject_id } = req.query;

            if (!semester_id || !subject_id) {
                return res.status(400).json({ success: false, message: 'semester_id and subject_id are required' });
            }

            const students = await TeacherService.getMarks(teacherId, semester_id, subject_id);

            return ResponseHandler.success(
                res,
                { students },
                'Marks retrieved successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Save marks
     * POST /api/teacher/marks
     */
    static async saveMarks(req, res, next) {
        try {
            const teacherId = await getTeacherId(req.user.id);
            await TeacherService.saveMarks(teacherId, req.body);

            return ResponseHandler.success(
                res,
                null,
                'Marks saved successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== CHAT ====================

    /**
     * Get students for chat (from assigned semesters)
     * GET /api/teacher/chat/students
     */
    static async getChatStudents(req, res, next) {
        try {
            const data = await TeacherService.getChatStudents(req.user.id);

            return ResponseHandler.success(
                res,
                data,
                'Chat students retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get chat history with a student
     * GET /api/teacher/chat/history/:studentUserId
     */
    static async getChatHistory(req, res, next) {
        try {
            const messages = await TeacherService.getChatHistory(
                req.user.id,
                parseInt(req.params.studentUserId)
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
     * Send message to a student
     * POST /api/teacher/chat/send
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

            const chatMessage = await TeacherService.sendMessage(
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

    /**
     * Broadcast message to all students in a semester
     * POST /api/teacher/chat/broadcast
     */
    static async broadcastMessage(req, res, next) {
        try {
            const { semesterId, message } = req.body;

            let fileInfo = null;
            if (req.files && req.files.length > 0) {
                const file = req.files[0];
                fileInfo = {
                    url: `/uploads/chat/${file.filename}`,
                    name: file.originalname,
                    type: file.mimetype,
                };
            }

            const result = await TeacherService.broadcastMessage(
                req.user.id,
                parseInt(semesterId),
                message,
                fileInfo
            );

            return ResponseHandler.success(
                res,
                result,
                'Broadcast sent successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }
}

module.exports = TeacherController;

