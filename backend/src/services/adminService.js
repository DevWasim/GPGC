const {
    User,
    Teacher,
    Student,
    Semester,
    Subject,
    TeacherSemester,
    Attendance,
    AdminLog,
    sequelize
} = require('../models');
const { Op } = require('sequelize');
const {
    NotFoundError,
    ConflictError,
    ValidationError
} = require('../utils/errors');
const { sanitizeUser, getPagination, extractPaginationParams } = require('../utils/helpers');

/**
 * Admin Service
 * Business logic for admin operations
 */

class AdminService {
    // ==================== USER MANAGEMENT ====================

    /**
     * Get all users with pagination and filters
     */
    static async getUsers(query) {
        const { page, limit } = extractPaginationParams(query);
        const { role, status, search } = query;

        const where = {};
        if (role) where.role = role;
        if (status) where.status = status;
        if (search) {
            where[sequelize.Op.or] = [
                { name: { [sequelize.Op.like]: `%${search}%` } },
                { email: { [sequelize.Op.like]: `%${search}%` } },
            ];
        }

        const { count, rows: users } = await User.findAndCountAll({
            where,
            attributes: { exclude: ['password', 'refresh_token'] },
            limit,
            offset: (page - 1) * limit,
            order: [['created_at', 'DESC']],
            include: [
                {
                    model: Teacher,
                    as: 'teacherProfile',
                    attributes: ['id', 'designation', 'department', 'phone'],
                },
                {
                    model: Student,
                    as: 'studentProfile',
                    attributes: ['id', 'semester_id', 'roll_no', 'program'],
                    include: [{
                        model: Semester,
                        as: 'semester',
                        attributes: ['id', 'name'],
                    }],
                },
            ],
        });

        const pagination = getPagination(page, limit, count);

        return { users, pagination };
    }

    /**
     * Get single user by ID
     */
    static async getUserById(userId) {
        const user = await User.findByPk(userId, {
            attributes: { exclude: ['password', 'refresh_token'] },
            include: [
                {
                    model: Teacher,
                    as: 'teacherProfile',
                    attributes: ['id', 'designation', 'department', 'phone'],
                },
                {
                    model: Student,
                    as: 'studentProfile',
                    attributes: ['id', 'semester_id', 'roll_no', 'program'],
                    include: [{
                        model: Semester,
                        as: 'semester',
                        attributes: ['id', 'name'],
                    }],
                },
            ],
        });

        if (!user) {
            throw new NotFoundError('User not found');
        }

        if (user.role === 'teacher' && user.teacherProfile) {
            const teacherId = user.teacherProfile.id;
            const [
                assignedSemestersCount,
                createdTestsCount,
                createdHomeworksCount,
                markedAttendanceCount
            ] = await Promise.all([
                TeacherSemester.count({ where: { teacher_id: teacherId } }),
                sequelize.models.Test.count({ where: { created_by: teacherId } }),
                sequelize.models.Homework.count({ where: { created_by: teacherId } }),
                Attendance.count({ where: { marked_by: teacherId } })
            ]);

            user.teacherProfile.setDataValue('assignedSemestersCount', assignedSemestersCount);
            user.teacherProfile.setDataValue('createdTestsCount', createdTestsCount);
            user.teacherProfile.setDataValue('createdHomeworksCount', createdHomeworksCount);
            user.teacherProfile.setDataValue('markedAttendanceCount', markedAttendanceCount);
        } else if (user.role === 'student' && user.studentProfile) {
            const studentId = user.studentProfile.id;

            // Fetch summaries
            const [attendanceStats, results] = await Promise.all([
                Attendance.findAll({
                    where: { student_id: studentId },
                    attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
                    group: ['status']
                }),
                sequelize.models.Result.findAll({
                    where: { student_id: studentId },
                    limit: 10,
                    order: [['created_at', 'DESC']],
                    include: [{ model: Semester, as: 'semester', attributes: ['name'] }]
                })
            ]);

            user.studentProfile.setDataValue('attendanceStats', attendanceStats);
            user.studentProfile.setDataValue('recentResults', results);
        }

        return user;
    }

    /**
     * Create new user (teacher, student, or admin)
     */
    static async createUser(userData) {
        const transaction = await sequelize.transaction();

        try {
            // Check if email already exists
            const existingUser = await User.findOne({
                where: { email: userData.email }
            });

            if (existingUser) {
                throw new ConflictError('Email already in use');
            }

            // Create user
            const user = await User.create({
                name: userData.name,
                email: userData.email,
                password: userData.password,
                role: userData.role,
                status: userData.status || 'active',
            }, { transaction });

            // Create role-specific profile
            if (userData.role === 'teacher') {
                await Teacher.create({
                    user_id: user.id,
                    designation: userData.designation,
                    department: userData.department,
                    phone: userData.phone,
                }, { transaction });
            } else if (userData.role === 'student') {
                // Verify semester exists
                const semester = await Semester.findByPk(userData.semester_id);
                if (!semester) {
                    throw new NotFoundError('Semester not found');
                }

                await Student.create({
                    user_id: user.id,
                    semester_id: userData.semester_id,
                    roll_no: userData.roll_no,
                    program: userData.program,
                }, { transaction });
            }

            await transaction.commit();

            return await this.getUserById(user.id);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Update user
     */
    static async updateUser(userId, updateData) {
        const transaction = await sequelize.transaction();

        try {
            const user = await User.findByPk(userId);

            if (!user) {
                throw new NotFoundError('User not found');
            }

            // Check email uniqueness if email is being updated
            if (updateData.email && updateData.email !== user.email) {
                const existingUser = await User.findOne({
                    where: { email: updateData.email }
                });

                if (existingUser) {
                    throw new ConflictError('Email already in use');
                }
            }

            // Update user
            await user.update({
                name: updateData.name || user.name,
                email: updateData.email || user.email,
                status: updateData.status || user.status,
            }, { transaction });

            // Update role-specific profile
            if (user.role === 'teacher') {
                const teacherUpdate = {};
                if (updateData.designation) teacherUpdate.designation = updateData.designation;
                if (updateData.department) teacherUpdate.department = updateData.department;
                if (updateData.phone) teacherUpdate.phone = updateData.phone;

                if (Object.keys(teacherUpdate).length > 0) {
                    await Teacher.update(
                        teacherUpdate,
                        { where: { user_id: userId }, transaction }
                    );
                }
            } else if (user.role === 'student') {
                const studentUpdate = {};
                if (updateData.roll_no) studentUpdate.roll_no = updateData.roll_no;
                if (updateData.program) studentUpdate.program = updateData.program;

                if (updateData.semester_id) {
                    const semester = await Semester.findByPk(updateData.semester_id);
                    if (!semester) {
                        throw new NotFoundError('Semester not found');
                    }
                    studentUpdate.semester_id = updateData.semester_id;
                }

                if (Object.keys(studentUpdate).length > 0) {
                    await Student.update(
                        studentUpdate,
                        { where: { user_id: userId }, transaction }
                    );
                }
            }

            await transaction.commit();

            return await this.getUserById(userId);
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Update user password
     */
    static async updateUserPassword(userId, newPassword) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new NotFoundError('User not found');
        }

        user.password = newPassword;
        await user.save();

        return true;
    }

    /**
     * Delete user
     */
    static async deleteUser(userId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new NotFoundError('User not found');
        }

        // Prevent deleting own account
        // This check would need the current admin's ID passed in

        await user.destroy();

        return true;
    }

    // ==================== SEMESTER MANAGEMENT ====================

    /**
     * Get all semesters
     */
    static async getSemesters() {
        const semesters = await Semester.findAll({
            order: [['id', 'ASC']],
            include: [
                {
                    model: Student,
                    as: 'students',
                    attributes: ['id'],
                },
                {
                    model: Subject,
                    as: 'subjects',
                    attributes: ['id', 'name'],
                },
                {
                    model: Teacher,
                    as: 'teachers',
                    attributes: ['id', 'designation'],
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name']
                    }]
                }
            ],
        });

        return semesters.map(sem => ({
            ...sem.toJSON(),
            studentCount: sem.students ? sem.students.length : 0,
            subjectCount: sem.subjects ? sem.subjects.length : 0,
            teacherCount: sem.teachers ? sem.teachers.length : 0,
            teachers: sem.teachers ? sem.teachers.map(t => ({ id: t.id, name: t.user ? t.user.name : 'Unknown' })) : []
        }));
    }

    /**
     * Get semester by ID
     */
    static async getSemesterById(semesterId) {
        const semester = await Semester.findByPk(semesterId, {
            include: [
                {
                    model: Student,
                    as: 'students',
                    attributes: ['id'],
                },
                {
                    model: Subject,
                    as: 'subjects',
                    attributes: ['id', 'name'],
                },
                {
                    model: Teacher,
                    as: 'teachers',
                    attributes: ['id', 'designation'],
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'email'],
                    }],
                },
            ],
        });

        if (!semester) {
            throw new NotFoundError('Semester not found');
        }

        return semester;
    }

    /**
     * Create semester
     */
    static async createSemester(semesterData) {
        const semester = await Semester.create(semesterData);
        return semester;
    }

    /**
     * Update semester
     */
    static async updateSemester(semesterId, updateData) {
        const semester = await Semester.findByPk(semesterId);

        if (!semester) {
            throw new NotFoundError('Semester not found');
        }

        await semester.update(updateData);

        return semester;
    }

    /**
     * Delete semester
     */
    static async deleteSemester(semesterId) {
        const semester = await Semester.findByPk(semesterId, {
            include: [
                { model: Student, as: 'students' },
                { model: Subject, as: 'subjects' },
            ],
        });

        if (!semester) {
            throw new NotFoundError('Semester not found');
        }

        // Check if semester has students or subjects
        if (semester.students && semester.students.length > 0) {
            throw new ValidationError('Cannot delete semester with enrolled students');
        }

        if (semester.subjects && semester.subjects.length > 0) {
            throw new ValidationError('Cannot delete semester with subjects');
        }

        await semester.destroy();

        return true;
    }

    // ==================== SUBJECT MANAGEMENT ====================

    /**
     * Get all subjects
     */
    static async getSubjects(query = {}) {
        const where = {};
        if (query.semester_id) {
            where.semester_id = query.semester_id;
        }

        const subjects = await Subject.findAll({
            where,
            include: [{
                model: Semester,
                as: 'semester',
                attributes: ['id', 'name'],
            }],
            order: [['semester_id', 'ASC'], ['name', 'ASC']],
        });

        return subjects;
    }

    /**
     * Get subject by ID
     */
    static async getSubjectById(subjectId) {
        const subject = await Subject.findByPk(subjectId, {
            include: [{
                model: Semester,
                as: 'semester',
                attributes: ['id', 'name'],
            }],
        });

        if (!subject) {
            throw new NotFoundError('Subject not found');
        }

        return subject;
    }

    /**
     * Create subject
     */
    static async createSubject(subjectData) {
        // Verify semester exists
        const semester = await Semester.findByPk(subjectData.semester_id);
        if (!semester) {
            throw new NotFoundError('Semester not found');
        }

        const subject = await Subject.create(subjectData);

        return await this.getSubjectById(subject.id);
    }

    /**
     * Update subject
     */
    static async updateSubject(subjectId, updateData) {
        const subject = await Subject.findByPk(subjectId);

        if (!subject) {
            throw new NotFoundError('Subject not found');
        }

        // Verify semester if being updated
        if (updateData.semester_id) {
            const semester = await Semester.findByPk(updateData.semester_id);
            if (!semester) {
                throw new NotFoundError('Semester not found');
            }
        }

        await subject.update(updateData);

        return await this.getSubjectById(subjectId);
    }

    /**
     * Delete subject
     */
    static async deleteSubject(subjectId) {
        const subject = await Subject.findByPk(subjectId);

        if (!subject) {
            throw new NotFoundError('Subject not found');
        }

        await subject.destroy();

        return true;
    }

    // ==================== TEACHER-SEMESTER ASSIGNMENT ====================

    /**
     * Assign teacher to semester
     */
    static async assignTeacherToSemester(teacherId, semesterId) {
        // Verify teacher exists
        const teacher = await Teacher.findByPk(teacherId);
        if (!teacher) {
            throw new NotFoundError('Teacher not found');
        }

        // Verify semester exists
        const semester = await Semester.findByPk(semesterId);
        if (!semester) {
            throw new NotFoundError('Semester not found');
        }

        // Check if assignment already exists
        const existingAssignment = await TeacherSemester.findOne({
            where: { teacher_id: teacherId, semester_id: semesterId },
        });

        if (existingAssignment) {
            throw new ConflictError('Teacher is already assigned to this semester');
        }

        await TeacherSemester.create({
            teacher_id: teacherId,
            semester_id: semesterId,
        });

        return true;
    }

    /**
     * Remove teacher from semester
     */
    static async removeTeacherFromSemester(teacherId, semesterId) {
        const assignment = await TeacherSemester.findOne({
            where: { teacher_id: teacherId, semester_id: semesterId },
        });

        if (!assignment) {
            throw new NotFoundError('Assignment not found');
        }

        await assignment.destroy();

        return true;
    }

    /**
     * Get teacher's assigned semesters
     */
    static async getTeacherSemesters(teacherId) {
        const teacher = await Teacher.findByPk(teacherId, {
            include: [{
                model: Semester,
                as: 'semesters',
                attributes: ['id', 'name'],
            }],
        });

        if (!teacher) {
            throw new NotFoundError('Teacher not found');
        }

        return teacher.semesters || [];
    }

    /**
     * Get audit logs
     */
    static async getAuditLogs({ page, limit }) {
        const offset = (page - 1) * limit;
        const { count, rows } = await AdminLog.findAndCountAll({
            include: [{
                model: User,
                as: 'admin',
                attributes: ['id', 'name', 'email']
            }],
            order: [['created_at', 'DESC']],
            limit: parseInt(limit),
            offset: parseInt(offset),
        });

        return {
            logs: rows,
            pagination: {
                total: count,
                page: parseInt(page),
                pages: Math.ceil(count / limit)
            }
        };
    }
    /**
     * Get dashboard statistics
     */
    static async getDashboardStats() {
        // 1. Basic Counts
        const totalTeachers = await User.count({ where: { role: 'teacher' } });
        const totalStudents = await User.count({ where: { role: 'student' } });
        const totalSemesters = await Semester.count();
        const totalSubjects = await Subject.count();

        // 2. Enrollment Trends (Last 6 Months)
        // Group by Month-Year. Note: SQLite/MySQL syntax differs. Assuming MySQL for now.
        const enrollmentTrends = await User.findAll({
            attributes: [
                [sequelize.fn('DATE_FORMAT', sequelize.col('created_at'), '%b'), 'month'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'students']
            ],
            where: { role: 'student' },
            group: [sequelize.fn('DATE_FORMAT', sequelize.col('created_at'), '%b')],
            order: [[sequelize.col('created_at'), 'ASC']],
            limit: 6
        });

        // 3. Department/Program Distribution
        // Group students by Program
        const studentsByProgram = await Student.findAll({
            attributes: [
                'program',
                [sequelize.fn('COUNT', sequelize.col('id')), 'value']
            ],
            group: ['program'],
        });

        // Format for frontend (add colors if needed, or let frontend handle)
        const colors = ['#1e3a5f', '#722f37', '#c9a227', '#10b981', '#3b82f6', '#8b5cf6'];
        const departmentDistribution = studentsByProgram.map((item, index) => ({
            name: item.program,
            value: parseInt(item.get('value')),
            color: colors[index % colors.length]
        }));

        // 4. Recent Activity (Audit logs)
        const recentActivity = await AdminLog.findAll({
            limit: 5,
            order: [['created_at', 'DESC']],
            include: [{ model: User, as: 'admin', attributes: ['name'] }]
        });

        // 5. Teacher Workload (Semesters Assigned)
        const teacherWorkloadData = await Teacher.findAll({
            attributes: ['id', 'designation'],
            include: [
                { model: User, as: 'user', attributes: ['name'] },
                { model: Semester, as: 'semesters', attributes: ['id', 'name'] }
            ]
        });

        const teacherWorkload = teacherWorkloadData.map(t => ({
            name: t.user ? t.user.name : 'Unknown',
            semesters: t.semesters ? t.semesters.length : 0,
            designation: t.designation
        }));

        return {
            totalTeachers,
            totalStudents,
            totalSemesters,
            totalSubjects,
            enrollmentTrends,
            departmentDistribution,
            recentActivity,
            teacherWorkload
        };
    }
}

module.exports = AdminService;
