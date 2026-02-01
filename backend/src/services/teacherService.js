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
    Result,
    Chat,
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
     * Get dashboard statistics for teacher
     */
    static async getDashboardStats(userId) {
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

        const semesterIds = teacher.semesters.map(s => s.id);

        // Count total students across all assigned semesters
        let totalStudents = 0;
        teacher.semesters.forEach(sem => {
            totalStudents += sem.students ? sem.students.length : 0;
        });

        // Count tests created by this teacher that have pending submissions
        const tests = await Test.findAll({
            where: { created_by: teacher.id },
            include: [{
                model: Semester,
                as: 'semester',
                attributes: ['id', 'name'],
            }, {
                model: Subject,
                as: 'subject',
                attributes: ['id', 'name'],
            }, {
                model: TestSubmission,
                as: 'submissions',
                attributes: ['id'],
            }],
        });

        // Pending evaluations = tests without all students having submitted
        let pendingEvaluations = 0;
        tests.forEach(test => {
            const studentsInSemester = teacher.semesters.find(s => s.id === test.semester_id)?.students?.length || 0;
            const submissionCount = test.submissions?.length || 0;
            if (submissionCount < studentsInSemester) {
                pendingEvaluations++;
            }
        });

        // Count homework submissions
        const homeworkSubmissions = await HomeworkSubmission.count({
            include: [{
                model: Homework,
                as: 'homework',
                where: { created_by: teacher.id },
                attributes: [],
            }],
        });

        // Get pending homework items (with due date in future and not all submitted)
        const homeworks = await Homework.findAll({
            where: { created_by: teacher.id },
            include: [{
                model: Semester,
                as: 'semester',
                attributes: ['id', 'name'],
            }, {
                model: Subject,
                as: 'subject',
                attributes: ['id', 'name'],
            }, {
                model: HomeworkSubmission,
                as: 'submissions',
                attributes: ['id'],
            }],
            order: [['due_date', 'ASC']],
        });

        // Prepare pending items for dashboard
        const pendingItems = [];

        // Add tests with pending submissions
        tests.forEach(test => {
            const studentsInSemester = teacher.semesters.find(s => s.id === test.semester_id)?.students?.length || 0;
            const submissionCount = test.submissions?.length || 0;
            const pendingCount = studentsInSemester - submissionCount;
            if (pendingCount > 0) {
                pendingItems.push({
                    id: test.id,
                    type: 'test',
                    title: test.title,
                    subject: test.subject?.name,
                    students: pendingCount,
                    //                    date: test.due_date,
                    date: test.due_date,
                });
            }
        });

        // Add homeworks with pending submissions
        homeworks.forEach(hw => {
            const studentsInSemester = teacher.semesters.find(s => s.id === hw.semester_id)?.students?.length || 0;
            const submissionCount = hw.submissions?.length || 0;
            const pendingCount = studentsInSemester - submissionCount;
            if (pendingCount > 0) {
                pendingItems.push({
                    id: hw.id,
                    type: 'homework',
                    title: hw.title,
                    subject: hw.subject?.name,
                    students: pendingCount,
                    date: hw.due_date,
                });
            }
        });

        // Sort pending items by date
        pendingItems.sort((a, b) => new Date(a.date) - new Date(b.date));

        return {
            assignedSemesters: teacher.semesters.length,
            totalStudents,
            pendingEvaluations,
            submittedHomework: homeworkSubmissions,
            semesters: teacher.semesters.map(s => ({
                id: s.id,
                name: s.name,
                studentCount: s.students ? s.students.length : 0,
            })),
            pendingItems: pendingItems.slice(0, 5), // Top 5 pending items
            tests: tests.map(t => ({
                id: t.id,
                title: t.title,
                subject: t.subject?.name,
                semester: t.semester?.name,
                testDate: t.due_date,
                submissionCount: t.submissions?.length || 0,
            })),
        };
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

    /**
     * Get subjects in a semester
     */
    static async getSemesterSubjects(teacherId, semesterId) {
        // Verify access
        await this.verifyTeacherSemesterAccess(teacherId, semesterId);

        const subjects = await Subject.findAll({
            where: { semester_id: semesterId },
            attributes: ['id', 'name'],
            order: [['name', 'ASC']],
        });

        return subjects;
    }

    // ==================== ATTENDANCE ====================

    /**
     * Generate attendance report (CSV)
     */
    static async generateAttendanceReport(teacherId, filters) {
        const { semester_id, subject_id, date, start_date, end_date } = filters;

        // Fetch attendance with associations
        const where = {};
        if (subject_id) where.subject_id = subject_id;
        if (date) where.date = date;
        if (start_date && end_date) {
            where.date = { [sequelize.Op.between]: [start_date, end_date] };
        }

        // Verify access if semester_id provided
        if (semester_id) {
            await this.verifyTeacherSemesterAccess(teacherId, semester_id);
        }

        const attendanceData = await Attendance.findAll({
            where,
            include: [
                {
                    model: Student,
                    as: 'student',
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['name'],
                    }],
                    where: semester_id ? { semester_id } : {},
                },
                {
                    model: Subject,
                    as: 'subject',
                    attributes: ['name'],
                },
            ],
            order: [['date', 'ASC'], ['student_id', 'ASC']],
        });

        // Convert to CSV
        const header = 'Date,Subject,Student Name,Roll No,Status\n';
        const rows = attendanceData.map(record => {
            const date = record.date;
            const subject = record.subject?.name || 'N/A';
            const student = record.student?.user?.name || 'N/A';
            const rollNo = record.student?.roll_no || 'N/A';
            const status = record.status;
            return `${date},${subject},${student},${rollNo},${status}`;
        }).join('\n');

        return header + rows;
    }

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
    // ==================== RESULTS / MARKS ====================

    /**
     * Get marks for a subject in a semester
     */
    static async getMarks(teacherId, semesterId, subjectId) {
        // Verify access - check if teacher teaches this semester
        // Note: Can also check if teacher teaches this specific subject if needed
        await this.verifyTeacherSemesterAccess(teacherId, semesterId);

        // Fetch all students in the semester
        const students = await Student.findAll({
            where: { semester_id: semesterId },
            include: [{
                model: User,
                as: 'user',
                attributes: ['id', 'name', 'email'],
            }],
            order: [[{ model: User, as: 'user' }, 'name', 'ASC']],
        });

        // Fetch existing results for this subject
        const results = await Result.findAll({
            where: {
                semester_id: semesterId,
                subject_id: subjectId,
            },
        });

        // Map results by student_id for easy lookup
        const resultsMap = {};
        results.forEach(r => {
            resultsMap[r.student_id] = r;
        });

        // Combine student data with their results
        return students.map(student => {
            const result = resultsMap[student.id];
            return {
                id: student.id,
                name: student.user.name,
                rollNo: student.id, // Assuming student ID is used as roll no for now
                midterm: result ? result.mid_term_marks : 0,
                assignments: result ? result.assignment_marks : 0,
                final: result ? result.final_marks : 0,
                total: result ? result.total_marks : 0,
                grade: result ? result.grade : '-',
            };
        });
    }

    /**
     * Save/Update marks for students
     */
    static async saveMarks(teacherId, marksData) {
        const { semester_id, subject_id, marks } = marksData; // marks is array of { student_id, midterm, assignments, final }

        // Verify access
        await this.verifyTeacherSemesterAccess(teacherId, semester_id);

        const transaction = await sequelize.transaction();

        try {
            for (const item of marks) {
                const total = parseFloat(item.midterm || 0) + parseFloat(item.assignments || 0) + parseFloat(item.final || 0);
                const percentage = (total / 180) * 100; // Assuming total marks 180 as per logic

                let grade = 'F';
                if (percentage >= 90) grade = 'A+';
                else if (percentage >= 80) grade = 'A';
                else if (percentage >= 70) grade = 'B';
                else if (percentage >= 60) grade = 'C';
                else if (percentage >= 50) grade = 'D';

                await Result.upsert({
                    student_id: item.student_id,
                    semester_id: semester_id,
                    subject_id: subject_id,
                    mid_term_marks: item.midterm || 0,
                    assignment_marks: item.assignments || 0,
                    final_marks: item.final || 0,
                    total_marks: total,
                    percentage: percentage,
                    grade: grade,
                }, {
                    transaction,
                    conflictFields: ['student_id', 'semester_id', 'subject_id'] // Specify conflict fields for upsert
                });
            }

            await transaction.commit();
            return true;
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }

    // ==================== CHAT ====================

    /**
     * Get all students from teacher's assigned semesters for chat
     */
    static async getChatStudents(userId) {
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
                    include: [{
                        model: User,
                        as: 'user',
                        attributes: ['id', 'name', 'email', 'status'],
                    }],
                }],
            }],
        });

        if (!teacher) {
            throw new NotFoundError('Teacher profile not found');
        }

        // Flatten students with semester info
        const students = [];
        teacher.semesters.forEach(sem => {
            if (sem.students) {
                sem.students.forEach(student => {
                    students.push({
                        id: student.id,
                        userId: student.user_id,
                        name: student.user?.name || 'Unknown',
                        email: student.user?.email,
                        rollNo: student.roll_no,
                        program: student.program,
                        semesterId: sem.id,
                        semesterName: sem.name,
                        status: student.user?.status || 'active',
                    });
                });
            }
        });

        return {
            semesters: teacher.semesters.map(s => ({ id: s.id, name: s.name })),
            students,
        };
    }

    /**
     * Get chat history between teacher and a student
     */
    static async getChatHistory(userId, studentUserId) {
        const { Op } = require('sequelize');

        const messages = await Chat.findAll({
            where: {
                [Op.or]: [
                    { sender_id: userId, receiver_id: studentUserId },
                    { sender_id: studentUserId, receiver_id: userId },
                    // Also include broadcast messages to this student's semester
                    {
                        sender_id: userId,
                        is_broadcast: true,
                        receiver_id: null,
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
                {
                    model: Semester,
                    as: 'semester',
                    attributes: ['id', 'name'],
                },
            ],
            order: [['created_at', 'ASC']],
            limit: 100, // Limit to last 100 messages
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
            semesterName: msg.semester?.name,
            timestamp: msg.createdAt,
        }));
    }

    /**
     * Send message to a single student
     */
    static async sendMessage(userId, receiverId, message, fileInfo = null) {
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

    /**
     * Broadcast message/file to all students in a semester
     */
    static async broadcastMessage(userId, semesterId, message, fileInfo = null) {
        const teacher = await Teacher.findOne({ where: { user_id: userId } });
        if (!teacher) {
            throw new NotFoundError('Teacher profile not found');
        }

        // Verify access
        await this.verifyTeacherSemesterAccess(teacher.id, semesterId);

        // Get all students in the semester
        const students = await Student.findAll({
            where: { semester_id: semesterId },
            attributes: ['id', 'user_id'],
        });

        if (students.length === 0) {
            throw new NotFoundError('No students found in this semester');
        }

        const transaction = await sequelize.transaction();

        try {
            const chatMessages = [];

            // Create a message for each student
            for (const student of students) {
                const chatData = {
                    sender_id: userId,
                    receiver_id: student.user_id,
                    semester_id: semesterId,
                    message: message || null,
                    is_broadcast: true,
                };

                if (fileInfo) {
                    chatData.file_url = fileInfo.url;
                    chatData.file_name = fileInfo.name;
                    chatData.file_type = fileInfo.type;
                }

                chatMessages.push(chatData);
            }

            await Chat.bulkCreate(chatMessages, { transaction });
            await transaction.commit();

            return {
                success: true,
                recipientCount: students.length,
                message: `Message sent to ${students.length} students`,
            };
        } catch (error) {
            await transaction.rollback();
            throw error;
        }
    }
}

module.exports = TeacherService;
