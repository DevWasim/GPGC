const { Sequelize } = require('sequelize');
const dbConfig = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const config = dbConfig[env];

const sequelize = new Sequelize(
    config.database,
    config.username,
    config.password,
    {
        host: config.host,
        port: config.port,
        dialect: config.dialect,
        logging: config.logging,
        pool: config.pool,
        define: {
            underscored: true,
            timestamps: true,
        },
    }
);

// Import models
const User = require('./User')(sequelize);
const Semester = require('./Semester')(sequelize);
const Teacher = require('./Teacher')(sequelize);
const Student = require('./Student')(sequelize);
const TeacherSemester = require('./TeacherSemester')(sequelize);
const Subject = require('./Subject')(sequelize);
const Attendance = require('./Attendance')(sequelize);
const Test = require('./Test')(sequelize);
const TestSubmission = require('./TestSubmission')(sequelize);
const Homework = require('./Homework')(sequelize);
const HomeworkSubmission = require('./HomeworkSubmission')(sequelize);
const Result = require('./Result')(sequelize);
const Chat = require('./Chat')(sequelize);
const AdminLog = require('./AdminLog')(sequelize);

// Define Associations

// User -> Teacher (1:1)
User.hasOne(Teacher, { foreignKey: 'user_id', as: 'teacherProfile' });
Teacher.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User -> Student (1:1)
User.hasOne(Student, { foreignKey: 'user_id', as: 'studentProfile' });
Student.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Semester -> Student (1:N)
Semester.hasMany(Student, { foreignKey: 'semester_id', as: 'students' });
Student.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });

// Teacher <-> Semester (M:N through TeacherSemester)
Teacher.belongsToMany(Semester, { through: TeacherSemester, foreignKey: 'teacher_id', as: 'semesters' });
Semester.belongsToMany(Teacher, { through: TeacherSemester, foreignKey: 'semester_id', as: 'teachers' });
Teacher.hasMany(TeacherSemester, { foreignKey: 'teacher_id', as: 'semesterAssignments' });
TeacherSemester.belongsTo(Teacher, { foreignKey: 'teacher_id', as: 'teacher' });
TeacherSemester.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });

// Semester -> Subject (1:N)
Semester.hasMany(Subject, { foreignKey: 'semester_id', as: 'subjects' });
Subject.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });

// Attendance associations
Student.hasMany(Attendance, { foreignKey: 'student_id', as: 'attendanceRecords' });
Attendance.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Subject.hasMany(Attendance, { foreignKey: 'subject_id', as: 'attendanceRecords' });
Attendance.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });
Teacher.hasMany(Attendance, { foreignKey: 'marked_by', as: 'markedAttendance' });
Attendance.belongsTo(Teacher, { foreignKey: 'marked_by', as: 'markedByTeacher' });

// Test associations
Subject.hasMany(Test, { foreignKey: 'subject_id', as: 'tests' });
Test.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });
Semester.hasMany(Test, { foreignKey: 'semester_id', as: 'tests' });
Test.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });
Teacher.hasMany(Test, { foreignKey: 'created_by', as: 'createdTests' });
Test.belongsTo(Teacher, { foreignKey: 'created_by', as: 'createdBy' });

// TestSubmission associations
Test.hasMany(TestSubmission, { foreignKey: 'test_id', as: 'submissions' });
TestSubmission.belongsTo(Test, { foreignKey: 'test_id', as: 'test' });
Student.hasMany(TestSubmission, { foreignKey: 'student_id', as: 'testSubmissions' });
TestSubmission.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Homework associations
Subject.hasMany(Homework, { foreignKey: 'subject_id', as: 'homeworks' });
Homework.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });
Semester.hasMany(Homework, { foreignKey: 'semester_id', as: 'homeworks' });
Homework.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });
Teacher.hasMany(Homework, { foreignKey: 'created_by', as: 'createdHomeworks' });
Homework.belongsTo(Teacher, { foreignKey: 'created_by', as: 'createdBy' });

// HomeworkSubmission associations
Homework.hasMany(HomeworkSubmission, { foreignKey: 'homework_id', as: 'submissions' });
HomeworkSubmission.belongsTo(Homework, { foreignKey: 'homework_id', as: 'homework' });
Student.hasMany(HomeworkSubmission, { foreignKey: 'student_id', as: 'homeworkSubmissions' });
HomeworkSubmission.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });

// Result associations
Student.hasMany(Result, { foreignKey: 'student_id', as: 'results' });
Result.belongsTo(Student, { foreignKey: 'student_id', as: 'student' });
Semester.hasMany(Result, { foreignKey: 'semester_id', as: 'results' });
Result.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });
Subject.hasMany(Result, { foreignKey: 'subject_id', as: 'results' });
Result.belongsTo(Subject, { foreignKey: 'subject_id', as: 'subject' });

// Chat associations
User.hasMany(Chat, { foreignKey: 'sender_id', as: 'sentMessages' });
Chat.belongsTo(User, { foreignKey: 'sender_id', as: 'sender' });
User.hasMany(Chat, { foreignKey: 'receiver_id', as: 'receivedMessages' });
Chat.belongsTo(User, { foreignKey: 'receiver_id', as: 'receiver' });
Semester.hasMany(Chat, { foreignKey: 'semester_id', as: 'chats' });
Chat.belongsTo(Semester, { foreignKey: 'semester_id', as: 'semester' });

// Admin Log associations
User.hasMany(AdminLog, { foreignKey: 'admin_id', as: 'logs' });
AdminLog.belongsTo(User, { foreignKey: 'admin_id', as: 'admin' });

module.exports = {
    sequelize,
    Sequelize,
    User,
    Semester,
    Teacher,
    Student,
    TeacherSemester,
    Subject,
    Attendance,
    Test,
    TestSubmission,
    Homework,
    HomeworkSubmission,
    Result,
    Chat,
    AdminLog,
};
