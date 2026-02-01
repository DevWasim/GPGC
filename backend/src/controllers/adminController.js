const AdminService = require('../services/adminService');
const ResponseHandler = require('../utils/responseHandler');

/**
 * Admin Controller
 * Handles admin-related HTTP requests
 */

class AdminController {
    // ==================== USER MANAGEMENT ====================

    /**
     * Get all users
     * GET /api/admin/users
     */
    static async getUsers(req, res, next) {
        try {
            const result = await AdminService.getUsers(req.query);

            return ResponseHandler.successWithPagination(
                res,
                result.users,
                result.pagination,
                'Users retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get single user
     * GET /api/admin/users/:id
     */
    static async getUser(req, res, next) {
        try {
            const user = await AdminService.getUserById(req.params.id);

            return ResponseHandler.success(
                res,
                { user },
                'User retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create user
     * POST /api/admin/users
     */
    static async createUser(req, res, next) {
        try {
            const user = await AdminService.createUser(req.body);

            return ResponseHandler.success(
                res,
                { user },
                'User created successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update user
     * PUT /api/admin/users/:id
     */
    static async updateUser(req, res, next) {
        try {
            const user = await AdminService.updateUser(req.params.id, req.body);

            return ResponseHandler.success(
                res,
                { user },
                'User updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update user password
     * PUT /api/admin/users/:id/password
     */
    static async updateUserPassword(req, res, next) {
        try {
            await AdminService.updateUserPassword(req.params.id, req.body.password);

            return ResponseHandler.success(
                res,
                null,
                'Password updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete user
     * DELETE /api/admin/users/:id
     */
    static async deleteUser(req, res, next) {
        try {
            await AdminService.deleteUser(req.params.id);

            return ResponseHandler.success(
                res,
                null,
                'User deleted successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== SEMESTER MANAGEMENT ====================

    /**
     * Get all semesters
     * GET /api/admin/semesters
     */
    static async getSemesters(req, res, next) {
        try {
            const semesters = await AdminService.getSemesters();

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
     * Get single semester
     * GET /api/admin/semesters/:id
     */
    static async getSemester(req, res, next) {
        try {
            const semester = await AdminService.getSemesterById(req.params.id);

            return ResponseHandler.success(
                res,
                { semester },
                'Semester retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create semester
     * POST /api/admin/semesters
     */
    static async createSemester(req, res, next) {
        try {
            const semester = await AdminService.createSemester(req.body);

            return ResponseHandler.success(
                res,
                { semester },
                'Semester created successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update semester
     * PUT /api/admin/semesters/:id
     */
    static async updateSemester(req, res, next) {
        try {
            const semester = await AdminService.updateSemester(req.params.id, req.body);

            return ResponseHandler.success(
                res,
                { semester },
                'Semester updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete semester
     * DELETE /api/admin/semesters/:id
     */
    static async deleteSemester(req, res, next) {
        try {
            await AdminService.deleteSemester(req.params.id);

            return ResponseHandler.success(
                res,
                null,
                'Semester deleted successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== SUBJECT MANAGEMENT ====================

    /**
     * Get all subjects
     * GET /api/admin/subjects
     */
    static async getSubjects(req, res, next) {
        try {
            const subjects = await AdminService.getSubjects(req.query);

            return ResponseHandler.success(
                res,
                { subjects },
                'Subjects retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get single subject
     * GET /api/admin/subjects/:id
     */
    static async getSubject(req, res, next) {
        try {
            const subject = await AdminService.getSubjectById(req.params.id);

            return ResponseHandler.success(
                res,
                { subject },
                'Subject retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Create subject
     * POST /api/admin/subjects
     */
    static async createSubject(req, res, next) {
        try {
            const subject = await AdminService.createSubject(req.body);

            return ResponseHandler.success(
                res,
                { subject },
                'Subject created successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Update subject
     * PUT /api/admin/subjects/:id
     */
    static async updateSubject(req, res, next) {
        try {
            const subject = await AdminService.updateSubject(req.params.id, req.body);

            return ResponseHandler.success(
                res,
                { subject },
                'Subject updated successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Delete subject
     * DELETE /api/admin/subjects/:id
     */
    static async deleteSubject(req, res, next) {
        try {
            await AdminService.deleteSubject(req.params.id);

            return ResponseHandler.success(
                res,
                null,
                'Subject deleted successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    // ==================== TEACHER-SEMESTER ASSIGNMENTS ====================

    /**
     * Assign teacher to semester
     * POST /api/admin/teacher-semester
     */
    static async assignTeacher(req, res, next) {
        try {
            await AdminService.assignTeacherToSemester(
                req.body.teacher_id,
                req.body.semester_id
            );

            return ResponseHandler.success(
                res,
                null,
                'Teacher assigned to semester successfully',
                201
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Remove teacher from semester
     * DELETE /api/admin/teacher-semester
     */
    static async removeTeacher(req, res, next) {
        try {
            await AdminService.removeTeacherFromSemester(
                req.body.teacher_id,
                req.body.semester_id
            );

            return ResponseHandler.success(
                res,
                null,
                'Teacher removed from semester successfully'
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get teacher's assigned semesters
     * GET /api/admin/teachers/:id/semesters
     */
    static async getTeacherSemesters(req, res, next) {
        try {
            const semesters = await AdminService.getTeacherSemesters(req.params.id);

            return ResponseHandler.success(
                res,
                { semesters },
                'Teacher semesters retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }
    /**
     * Get dashboard stats
     * GET /api/admin/stats
     */
    static async getStats(req, res, next) {
        try {
            const stats = await AdminService.getDashboardStats();
            return ResponseHandler.success(res, stats, 'Dashboard stats retrieved successfully');
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get audit logs
     * GET /api/admin/audit-logs
     */
    static async getAuditLogs(req, res, next) {
        try {
            const { page = 1, limit = 20 } = req.query;
            const result = await AdminService.getAuditLogs({ page, limit });

            return ResponseHandler.successWithPagination(
                res,
                result.logs,
                result.pagination,
                'Audit logs retrieved successfully'
            );
        } catch (error) {
            next(error);
        }
    }
}

module.exports = AdminController;
