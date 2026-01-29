const {
    Teacher,
    Student,
    Semester,
    Subject,
    Attendance,
    Test,
    TestSubmission,
    Homework,
    HomeworkSubmission,
    User,
    TeacherSemester,
    sequelize,
} = require('../models');
const {
    NotFoundError,
    AuthorizationError,
    ValidationError,
} = require('../utils/errors');
const { getPagination, extractPaginationParams } = require('../utils/helpers');

/**
 * Teacher Service
 * Business logic for teacher operations
 */

class TeacherService {
    /**
     * Verify teacher has access to semester
     */
    static async verifyTeacherSemesterAccess(teacherId, semesterId) {
        const assignment = await TeacherSemester.findOne({
            where: { teacher_id: teacherId, semester_id: semesterId },
        });

        if (!assignment) {
            throw new AuthorizationError('You do not have access to this semester');
        }

        return true;
    }

    /**
     * Get teacher's assigned semesters
     */
    static async getAssignedSemesters(userId) {
        const teacher = await Teacher.findOne({
            where: { user_id: userId },
            include: [{
                model: Semester,
                as: 'semesters',
                attributes: ['id', 'name'],
                through: { attributes: [] },
                include: [{
                    model: Student,
                    as: 'students',
                    attributes: ['id'],
                }],
            }],
        });

        if (!teacher) {
            throw new NotFoundError('Teacher profile not found');
        }

        return teacher.semesters.map(sem => ({
            ...sem.toJSON(),
            studentCount: sem.students ? sem.students.length : 0,
        }));
    }

    /**
     * Get students in a semester
     */
    static async getSemesterStudents(teacherId, semesterId) {
        // Verify access
        await this.verifyTeacherSemesterAccess(teacherId, semesterId);

        const students = await Student.findAll({
            where: { semester_id: semesterId },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email', 'status'],
            }],
            order: [[{ model: User, as: 'user' }, 'name', 'ASC']],
        });

        return students;
    }

    // ==================== ATTENDANCE ====================

    /**
     * Mark attendance (batch)
     */
    static async markAttendance(teacherId, attendanceData) {
        const { semester_id, subject_id, date, attendance } = attendanceData;

        const transaction = await sequelize.transaction();

        try {
            // Verify teacher access
            await this.verifyTeacherSemesterAccess(teacherId, semester_id);

            // Verify subject exists and belongs to semester
            const subject = await Subject.findOne({
                where: { id: subject_id, semester_id },
            });

            if (!subject) {
                throw new NotFoundError('Subject not found in this semester');
            }

            // Delete existing attendance for this date/subject (to allow updates)
            await Attendance.destroy({
                where: {
                    subject_id,
                    date,
                },
                transaction,
            });

            // Create attendance records
            const attendanceRecords = attendance.map(record => ({
                student_id: record.student_id,
                subject_id,
                date,
                status: record.status,
                marked_by: teacherId,
            }));

            await Attendance.bulkCreate(attendanceRecords, { transaction });

            await transaction.commit();

            return true;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    /**
     * Get attendance records
     */
    static async getAttendance(teacherId, filters) {
        const { semester_id, subject_id, date, student_id } = filters;

        // Build where clause
        const where = {};
        if (subject_id) where.subject_id = subject_id;
        if (date) where.date = date;
        if (student_id) where.student_id = student_id;

        const attendance = await Attendance.findAll({
            where,
            include: [
                {
                    model: Student,
                    as: 'student',
                    ...(semester_id && { where: { semester_id } }),
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name'],
                    }],
                },
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['date', 'DESC'], ['student_id', 'ASC']],
        });

        return attendance;
    }

    // ==================== TESTS ====================

    /**
     * Create test
     */
    static async createTest(teacherId, testData) {
        const { semester_id, subject_id } = testData;

        // Verify access
        await this.verifyTeacherSemesterAccess(teacherId, semester_id);

        // Verify subject
        const subject = await Subject.findOne({
            where: { id: subject_id, semester_id },
        });

        if (!subject) {
            throw new NotFoundError('Subject not found in this semester');
        }

        const test = await Test.create({
            ...testData,
            created_by: teacherId,
        });

        return await this.getTestById(test.id);
    }

    /**
     * Get test by ID
     */
    static async getTestById(testId) {
        const test = await Test.findByPk(testId, {
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
                {
                    model: TestSubmission,
                    as: 'submissions',
                    include: [{
                        model: Student,
                        as: 'student',
                        include: [{
                            model: User,
                            as: 'user',
                            attributes: ['id', 'name'],
                        }],
                    }],
                },
            ],
        });

        if (!test) {
            throw new NotFoundError('Test not found');
        }

        return test;
    }

    /**
     * Get all tests for teacher
     */
    static async getTests(teacherId, filters) {
        const { semester_id, subject_id } = filters;

        const where = { created_by: teacherId };
        if (semester_id) where.semester_id = semester_id;
        if (subject_id) where.subject_id = subject_id;

        const tests = await Test.findAll({
            where,
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
                {
                    model: TestSubmission,
                    as: 'submissions',
                    attributes: ['id'],
                },
            ],
            order: [['created_at', 'DESC']],
        });

        return tests.map(test => ({
            ...test.toJSON(),
            submissionCount: test.submissions ? test.submissions.length : 0,
        }));
    }

    /**
     * Update test
     */
    static async updateTest(teacherId, testId, updateData) {
        const test = await Test.findByPk(testId);

        if (!test) {
            throw new NotFoundError('Test not found');
        }

        // Verify ownership
        if (test.created_by !== teacherId) {
            throw new AuthorizationError('You can only update your own tests');
        }

        await test.update(updateData);

        return await this.getTestById(testId);
    }

    /**
     * Delete test
     */
    static async deleteTest(teacherId, testId) {
        const test = await Test.findByPk(testId);

        if (!test) {
            throw new NotFoundError('Test not found');
        }

        // Verify ownership
        if (test.created_by !== teacherId) {
            throw new AuthorizationError('You can only delete your own tests');
        }

        await test.destroy();

        return true;
    }

    /**
     * Grade test submissions
     */
    static async gradeTestSubmissions(teacherId, testId, submissions) {
        const test = await Test.findByPk(testId);

        if (!test) {
            throw new NotFoundError('Test not found');
        }

        // Verify ownership
        if (test.created_by !== teacherId) {
            throw new AuthorizationError('You can only grade your own tests');
        }

        const transaction = await sequelize.transaction();

        try {
            for (const submission of submissions) {
                // Validate marks
                if (submission.obtained_marks > test.total_marks) {
                    throw new ValidationError(
                        `Obtained marks cannot exceed total marks (${test.total_marks})`
                    );
                }

                // Create or update submission
                await TestSubmission.upsert({
                    test_id: testId,
                    student_id: submission.student_id,
                    obtained_marks: submission.obtained_marks,
                    submitted_at: new Date(),
                }, { transaction });
            }

            await transaction.commit();

            return true;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // ==================== HOMEWORK ====================

    /**
     * Create homework
     */
    static async createHomework(teacherId, homeworkData) {
        const { semester_id, subject_id } = homeworkData;

        // Verify access
        await this.verifyTeacherSemesterAccess(teacherId, semester_id);

        // Verify subject
        const subject = await Subject.findOne({
            where: { id: subject_id, semester_id },
        });

        if (!subject) {
            throw new NotFoundError('Subject not found in this semester');
        }

        const homework = await Homework.create({
            ...homeworkData,
            created_by: teacherId,
        });

        return await this.getHomeworkById(homework.id);
    }

    /**
     * Get homework by ID
     */
    static async getHomeworkById(homeworkId) {
        const homework = await Homework.findByPk(homeworkId, {
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
                {
                    model: HomeworkSubmission,
                    as: 'submissions',
                    include: [{
                        model: Student,
                        as: 'student',
                        include: [{
                            model: User,
                            as: 'user',
                            attributes: ['id', 'name'],
                        }],
                    }],
                },
            ],
        });

        if (!homework) {
            throw new NotFoundError('Homework not found');
        }

        return homework;
    }

    /**
     * Get all homework for teacher
     */
    static async getHomeworks(teacherId, filters) {
        const { semester_id, subject_id } = filters;

        const where = { created_by: teacherId };
        if (semester_id) where.semester_id = semester_id;
        if (subject_id) where.subject_id = subject_id;

        const homeworks = await Homework.findAll({
            where,
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
                {
                    model: HomeworkSubmission,
                    as: 'submissions',
                    attributes: ['id'],
                },
            ],
            order: [['due_date', 'DESC']],
        });

        return homeworks.map(hw => ({
            ...hw.toJSON(),
            submissionCount: hw.submissions ? hw.submissions.length : 0,
        }));
    }

    /**
     * Update homework
     */
    static async updateHomework(teacherId, homeworkId, updateData) {
        const homework = await Homework.findByPk(homeworkId);

        if (!homework) {
            throw new NotFoundError('Homework not found');
        }

        // Verify ownership
        if (homework.created_by !== teacherId) {
            throw new AuthorizationError('You can only update your own homework');
        }

        await homework.update(updateData);

        return await this.getHomeworkById(homeworkId);
    }

    /**
     * Delete homework
     */
    static async deleteHomework(teacherId, homeworkId) {
        const homework = await Homework.findByPk(homeworkId);

        if (!homework) {
            throw new NotFoundError('Homework not found');
        }

        // Verify ownership
        if (homework.created_by !== teacherId) {
            throw new AuthorizationError('You can only delete your own homework');
        }

        await homework.destroy();

        return true;
    }
}

module.exports = TeacherService;
