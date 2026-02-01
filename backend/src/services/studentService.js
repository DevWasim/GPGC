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
    Teacher,
    Chat,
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
            id: test.id,
            title: test.title,
            type: test.type,
            totalMarks: test.total_marks,
            dueDate: test.due_date,
            duration: test.duration || 60,
            subjectName: test.subject?.name || 'Unknown Subject',
            subjectId: test.subject?.id,
            isSubmitted: test.submissions && test.submissions.length > 0,
            obtainedMarks: test.submissions?.[0]?.obtained_marks || null,
            submittedAt: test.submissions?.[0]?.submitted_at || null,
            grade: test.submissions?.[0]
                ? this.calculateGrade((test.submissions[0].obtained_marks / test.total_marks) * 100)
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
            id: hw.id,
            title: hw.title,
            description: hw.description,
            dueDate: hw.due_date,
            subjectName: hw.subject?.name || 'Unknown Subject',
            subjectId: hw.subject?.id,
            isSubmitted: hw.submissions && hw.submissions.length > 0,
            submittedAt: hw.submissions?.[0]?.submitted_at || null,
            grade: hw.submissions?.[0]?.grade || null,
            filePath: hw.submissions?.[0]?.file_path || null,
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
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['createdAt', 'DESC']],
        });

        return results;
    }

    /**
     * Get student dashboard summary
     */
    static async getDashboard(userId) {
        const { Op } = require('sequelize');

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

        // Get attendance summary
        const attendanceResult = await this.getAttendance(userId);

        // Get tests with subject info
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
                    required: false,
                },
            ],
            order: [['due_date', 'ASC']],
        });

        // Get homeworks with subject info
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
                },
            ],
            order: [['due_date', 'ASC']],
        });

        // Get results with subject info
        const results = await Result.findAll({
            where: { student_id: student.id },
            include: [
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['createdAt', 'DESC']],
            limit: 5,
        });

        // Calculate pending items
        const pendingTests = tests.filter(t => !t.submissions || t.submissions.length === 0);
        const pendingHomeworks = homeworks.filter(h => !h.submissions || h.submissions.length === 0);

        // Create upcoming items list (tests and homeworks due in the future)
        const now = new Date();
        const upcomingItems = [];

        pendingTests.forEach(test => {
            if (test.due_date && new Date(test.due_date) >= now) {
                upcomingItems.push({
                    id: test.id,
                    type: 'test',
                    title: test.title || test.subject?.name || 'Test',
                    subject: test.subject?.name,
                    dueDate: test.due_date,
                    totalMarks: test.total_marks,
                });
            }
        });

        pendingHomeworks.forEach(hw => {
            if (hw.due_date && new Date(hw.due_date) >= now) {
                upcomingItems.push({
                    id: hw.id,
                    type: 'homework',
                    title: hw.title || hw.subject?.name || 'Homework',
                    subject: hw.subject?.name,
                    dueDate: hw.due_date,
                });
            }
        });

        // Sort by due date
        upcomingItems.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

        // Format recent results
        const recentResults = results.map(r => {
            const midTerm = parseFloat(r.mid_term_marks) || 0;
            const assignment = parseFloat(r.assignment_marks) || 0;
            const final = parseFloat(r.final_marks) || 0;
            const total = midTerm + assignment + final;
            return {
                id: r.id,
                subject: r.subject?.name || 'Unknown',
                type: 'Exam',
                midTermMarks: midTerm,
                assignmentMarks: assignment,
                finalMarks: final,
                totalMarks: total,
                maxTotal: 100,
                grade: this.calculateGrade(total),
            };
        });

        // Calculate average grade from results
        const submittedTests = tests.filter(t => t.submissions && t.submissions.length > 0);
        let averagePercentage = 0;
        if (submittedTests.length > 0) {
            const totalMarks = submittedTests.reduce((sum, t) => sum + (parseFloat(t.submissions[0]?.obtained_marks) || 0), 0);
            const maxMarks = submittedTests.reduce((sum, t) => sum + (t.total_marks || 100), 0);
            averagePercentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
        } else if (results.length > 0) {
            const totalFromResults = results.reduce((sum, r) =>
                sum + (parseFloat(r.mid_term_marks) || 0) + (parseFloat(r.assignment_marks) || 0) + (parseFloat(r.final_marks) || 0), 0);
            averagePercentage = totalFromResults / results.length;
        }

        return {
            student: {
                id: student.id,
                name: student.user?.name,
                email: student.user?.email,
                rollNo: student.roll_no,
                program: student.program,
            },
            semester: student.semester,
            attendance: attendanceResult.summary,
            pendingTests: pendingTests.length,
            pendingHomeworks: pendingHomeworks.length,
            totalTests: tests.length,
            totalHomeworks: homeworks.length,
            averageGrade: this.calculateGrade(averagePercentage),
            averagePercentage: Math.round(averagePercentage) || 0,
            upcomingItems: upcomingItems.slice(0, 5),
            recentResults,
        };
    }

    /**
     * Calculate letter grade from percentage
     */
    static calculateGrade(percentage) {
        if (percentage >= 90) return 'A+';
        if (percentage >= 85) return 'A';
        if (percentage >= 80) return 'A-';
        if (percentage >= 75) return 'B+';
        if (percentage >= 70) return 'B';
        if (percentage >= 65) return 'B-';
        if (percentage >= 60) return 'C+';
        if (percentage >= 55) return 'C';
        if (percentage >= 50) return 'C-';
        if (percentage >= 45) return 'D';
        return 'F';
    }


    // ==================== CHAT ====================

    /**
     * Get all teachers assigned to student's semester
     */
    static async getChatTeachers(userId) {
        const student = await Student.findOne({
            where: { user_id: userId },
            include: [{
                model: Semester,
                as: 'semester',
                attributes: ['id', 'name'],
            }],
        });

        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        // Get all teachers assigned to this student's semester
        const semester = await Semester.findByPk(student.semester_id, {
            include: [{
                model: Teacher,
                as: 'teachers',
                through: { attributes: [] },
                include: [{
                    model: User,
                    as: 'user',
                    attributes: ['id', 'name', 'email', 'status'],
                }],
            }],
        });

        if (!semester || !semester.teachers) {
            return { teachers: [], semester: student.semester };
        }

        const teachers = semester.teachers.map(teacher => ({
            id: teacher.id,
            userId: teacher.user_id,
            name: teacher.user?.name || 'Unknown',
            email: teacher.user?.email,
            designation: teacher.designation,
            department: teacher.department,
            status: teacher.user?.status || 'active',
        }));

        return {
            teachers,
            semester: { id: student.semester_id, name: student.semester?.name },
        };
    }

    /**
     * Get chat history between student and a teacher
     */
    static async getChatHistory(userId, teacherUserId) {
        const { Op } = require('sequelize');

        const student = await Student.findOne({ where: { user_id: userId } });
        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const messages = await Chat.findAll({
            where: {
                [Op.or]: [
                    { sender_id: userId, receiver_id: teacherUserId },
                    { sender_id: teacherUserId, receiver_id: userId },
                    // Also include broadcast messages from this teacher to student's semester
                    {
                        sender_id: teacherUserId,
                        is_broadcast: true,
                        semester_id: student.semester_id,
                    },
                ],
            },
            include: [
                {
                    model: User,
                    as: 'sender',
                    attributes: ['id', 'name', 'role'],
                },
                {
                    model: User,
                    as: 'receiver',
                    attributes: ['id', 'name', 'role'],
                },
            ],
            order: [['created_at', 'ASC']],
            limit: 100,
        });

        return messages.map(msg => ({
            id: msg.id,
            senderId: msg.sender_id,
            senderName: msg.sender?.name,
            senderRole: msg.sender?.role,
            receiverId: msg.receiver_id,
            message: msg.message,
            fileUrl: msg.file_url,
            fileName: msg.file_name,
            fileType: msg.file_type,
            isBroadcast: msg.is_broadcast,
            timestamp: msg.createdAt,
        }));
    }

    /**
     * Send message to a teacher
     */
    static async sendMessage(userId, receiverId, message, fileInfo = null) {
        const student = await Student.findOne({ where: { user_id: userId } });
        if (!student) {
            throw new NotFoundError('Student profile not found');
        }

        const chatData = {
            sender_id: userId,
            receiver_id: receiverId,
            message: message || null,
            is_broadcast: false,
        };

        if (fileInfo) {
            chatData.file_url = fileInfo.url;
            chatData.file_name = fileInfo.name;
            chatData.file_type = fileInfo.type;
        }

        const chat = await Chat.create(chatData);

        return {
            id: chat.id,
            senderId: chat.sender_id,
            receiverId: chat.receiver_id,
            message: chat.message,
            fileUrl: chat.file_url,
            fileName: chat.file_name,
            fileType: chat.file_type,
            timestamp: chat.createdAt,
        };
    }
}

module.exports = StudentService;
