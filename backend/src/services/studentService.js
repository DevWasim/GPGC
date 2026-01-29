const {
    Student,
    Attendance,
    Test,
    TestSubmission,
    Homework,
    HomeworkSubmission,
    Result,
    Subject,
    Semester,
    User,
    sequelize,
} = require('../models');
const {
    NotFoundError,
    AuthorizationError,
    ValidationError,
} = require('../utils/errors');

/**
 * Student Service
 * Business logic for student operations
 */

class StudentService {
    /**
     * Get student profile with semester info
     */
    static async getStudentProfile(userId) {
        const student = await Student.findOne({
            where: { user_id: userId },
            include: [
                {
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email'],
                },
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
            ],
        });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        return student;
    }

    // ==================== ATTENDANCE ====================

    /**
     * Get student's attendance records
     */
    static async getAttendance(userId, filters = {}) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const where = { student_id: student.id };
        if (filters.subject_id) where.subject_id = filters.subject_id;
        if (filters.date) where.date = filters.date;

        const attendance = await Attendance.findAll({
            where,
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name', 'semester_id'],
                },
            ],
            order: [['date', 'DESC']],
        });

        // Calculate attendance summary
        const totalClasses = attendance.length;
        const presentCount = attendance.filter(a => a.status === 'present').length;
        const absentCount = totalClasses - presentCount;
        const attendancePercentage = totalClasses > 0
            ? ((presentCount / totalClasses) * 100).toFixed(2)
            : 0;

        return {
            attendance,
            summary: {
                totalClasses,
                present: presentCount,
                absent: absentCount,
                percentage: parseFloat(attendancePercentage),
            },
        };
    }

    // ==================== TESTS ====================

    /**
     * Get available tests for student
     */
    static async getTests(userId) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const tests = await Test.findAll({
            where: { semester_id: student.semester_id },
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: TestSubmission,
                    as: 'submissions',
                    where: { student_id: student.id },
                    required: false, // LEFT JOIN to get all tests, submitted or not
                    attributes: ['id', 'obtained_marks', 'submitted_at'],
                },
            ],
            order: [['due_date', 'DESC']],
        });

        return tests.map(test => ({
            ...test.toJSON(),
            isSubmitted: test.submissions && test.submissions.length > 0,
            submission: test.submissions && test.submissions.length > 0
                ? test.submissions[0]
                : null,
        }));
    }

    /**
     * Get single test
     */
    static async getTestById(userId, testId) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const test = await Test.findOne({
            where: {
                id: testId,
                semester_id: student.semester_id,
            },
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: TestSubmission,
                    as: 'submissions',
                    where: { student_id: student.id },
                    required: false,
                    attributes: ['id', 'obtained_marks', 'submitted_at'],
                },
            ],
        });

        if (!test) {
            throw new NotFoundError('Test not found or not available for your semester');
        }

        return {
            ...test.toJSON(),
            isSubmitted: test.submissions && test.submissions.length > 0,
            submission: test.submissions && test.submissions.length > 0
                ? test.submissions[0]
                : null,
        };
    }

    /**
     * Submit test (mark as submitted, grading by teacher)
     */
    static async submitTest(userId, testId, submissionData) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const test = await Test.findOne({
            where: {
                id: testId,
                semester_id: student.semester_id,
            },
        });

        if (!test) {
            throw new NotFoundError('Test not found or not available for your semester');
        }

        // Check if already submitted
        const existingSubmission = await TestSubmission.findOne({
            where: {
                test_id: testId,
                student_id: student.id,
            },
        });

        if (existingSubmission) {
            throw new ValidationError('You have already submitted this test');
        }

        const submission = await TestSubmission.create({
            test_id: testId,
            student_id: student.id,
            obtained_marks: submissionData.obtained_marks || 0, // Will be graded by teacher
            submitted_at: new Date(),
        });

        return submission;
    }

    // ==================== HOMEWORK ====================

    /**
     * Get available homeworks for student
     */
    static async getHomeworks(userId) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const homeworks = await Homework.findAll({
            where: { semester_id: student.semester_id },
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: HomeworkSubmission,
                    as: 'submissions',
                    where: { student_id: student.id },
                    required: false,
                    attributes: ['id', 'file_path', 'submitted_at'],
                },
            ],
            order: [['due_date', 'DESC']],
        });

        return homeworks.map(hw => ({
            ...hw.toJSON(),
            isSubmitted: hw.submissions && hw.submissions.length > 0,
            submission: hw.submissions && hw.submissions.length > 0
                ? hw.submissions[0]
                : null,
        }));
    }

    /**
     * Get single homework
     */
    static async getHomeworkById(userId, homeworkId) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const homework = await Homework.findOne({
            where: {
                id: homeworkId,
                semester_id: student.semester_id,
            },
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
                {
                    model: HomeworkSubmission,
                    as: 'submissions',
                    where: { student_id: student.id },
                    required: false,
                    attributes: ['id', 'file_path', 'submitted_at'],
                },
            ],
        });

        if (!homework) {
            throw new NotFoundError('Homework not found or not available for your semester');
        }

        return {
            ...homework.toJSON(),
            isSubmitted: homework.submissions && homework.submissions.length > 0,
            submission: homework.submissions && homework.submissions.length > 0
                ? homework.submissions[0]
                : null,
        };
    }

    /**
     * Submit homework
     */
    static async submitHomework(userId, homeworkId, submissionData) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const homework = await Homework.findOne({
            where: {
                id: homeworkId,
                semester_id: student.semester_id,
            },
        });

        if (!homework) {
            throw new NotFoundError('Homework not found or not available for your semester');
        }

        // Check if already submitted
        const existingSubmission = await HomeworkSubmission.findOne({
            where: {
                homework_id: homeworkId,
                student_id: student.id,
            },
        });

        if (existingSubmission) {
            throw new ValidationError('You have already submitted this homework');
        }

        const submission = await HomeworkSubmission.create({
            homework_id: homeworkId,
            student_id: student.id,
            file_path: submissionData.file_path || null,
            submitted_at: new Date(),
        });

        return submission;
    }

    // ==================== RESULTS ====================

    /**
     * Get student results
     */
    static async getResults(userId) {
        const student = await Student.findOne({ where: { user_id: userId } });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const results = await Result.findAll({
            where: { student_id: student.id },
            include: [
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['created_at', 'DESC']],
        });

        return results;
    }

    /**
     * Get student dashboard summary
     */
    static async getDashboard(userId) {
        const student = await Student.findOne({
            where: { user_id: userId },
            include: [
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
            ],
        });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        // Get attendance summary
        const attendanceResult = await this.getAttendance(userId);

        // Get pending tests and homeworks
        const tests = await Test.findAll({
            where: { semester_id: student.semester_id },
            include: [{
                model: TestSubmission,
                as: 'submissions',
                where: { student_id: student.id },
                required: false,
            }],
        });

        const homeworks = await Homework.findAll({
            where: { semester_id: student.semester_id },
            include: [{
                model: HomeworkSubmission,
                as: 'submissions',
                where: { student_id: student.id },
                required: false,
            }],
        });

        const pendingTests = tests.filter(t => !t.submissions || t.submissions.length === 0).length;
        const pendingHomeworks = homeworks.filter(h => !h.submissions || h.submissions.length === 0).length;

        return {
            semester: student.semester,
            attendance: attendanceResult.summary,
            pendingTests,
            pendingHomeworks,
            totalTests: tests.length,
            totalHomeworks: homeworks.length,
        };
    }
}

module.exports = StudentService;
