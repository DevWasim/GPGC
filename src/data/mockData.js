// Mock Users
export const mockUsers = [
    {
        id: 1,
        name: 'Dr. Muhammad Ali',
        email: 'admin@gpgc.edu.pk',
        role: 'admin',
        department: 'Administration',
        designation: 'Principal / HOD',
    },
    {
        id: 2,
        name: 'Prof. Ahmed Khan',
        email: 'ahmed.khan@gpgc.edu.pk',
        role: 'teacher',
        department: 'Computer Science',
        designation: 'Associate Professor',
        assignedSemesters: [1, 2, 3],
    },
    {
        id: 3,
        name: 'Dr. Fatima Zahra',
        email: 'fatima.zahra@gpgc.edu.pk',
        role: 'teacher',
        department: 'Mathematics',
        designation: 'Assistant Professor',
        assignedSemesters: [2, 4, 6],
    },
    {
        id: 4,
        name: 'Muhammad Usman',
        email: 'usman@student.gpgc.edu.pk',
        role: 'student',
        rollNo: 'BSCS-2023-001',
        semester: 3,
        program: 'BS Computer Science',
    },
    {
        id: 5,
        name: 'Ayesha Bibi',
        email: 'ayesha@student.gpgc.edu.pk',
        role: 'student',
        rollNo: 'BSCS-2023-015',
        semester: 3,
        program: 'BS Computer Science',
    },
];

// Mock Teachers
export const mockTeachers = [
    { id: 1, name: 'Prof. Ahmed Khan', email: 'ahmed.khan@gpgc.edu.pk', department: 'Computer Science', designation: 'Associate Professor', semesters: [1, 2, 3], status: 'active', phone: '+92-300-1234567' },
    { id: 2, name: 'Dr. Fatima Zahra', email: 'fatima.zahra@gpgc.edu.pk', department: 'Mathematics', designation: 'Assistant Professor', semesters: [2, 4, 6], status: 'active', phone: '+92-301-2345678' },
    { id: 3, name: 'Mr. Hamza Ali', email: 'hamza.ali@gpgc.edu.pk', department: 'Physics', designation: 'Lecturer', semesters: [1, 3, 5], status: 'active', phone: '+92-302-3456789' },
    { id: 4, name: 'Dr. Sana Malik', email: 'sana.malik@gpgc.edu.pk', department: 'Chemistry', designation: 'Associate Professor', semesters: [4, 6, 8], status: 'inactive', phone: '+92-303-4567890' },
    { id: 5, name: 'Prof. Tariq Mahmood', email: 'tariq.mahmood@gpgc.edu.pk', department: 'English', designation: 'Professor', semesters: [1, 2, 5, 7], status: 'active', phone: '+92-304-5678901' },
    { id: 6, name: 'Ms. Nadia Khan', email: 'nadia.khan@gpgc.edu.pk', department: 'Economics', designation: 'Lecturer', semesters: [3, 5, 7], status: 'active', phone: '+92-305-6789012' },
];

// Mock Students
export const mockStudents = [
    { id: 1, name: 'Muhammad Usman', rollNo: 'BSCS-2023-001', email: 'usman@student.gpgc.edu.pk', semester: 3, program: 'BS Computer Science', status: 'active', phone: '+92-310-1234567', attendance: 85 },
    { id: 2, name: 'Ayesha Bibi', rollNo: 'BSCS-2023-015', email: 'ayesha@student.gpgc.edu.pk', semester: 3, program: 'BS Computer Science', status: 'active', phone: '+92-311-2345678', attendance: 92 },
    { id: 3, name: 'Ali Hassan', rollNo: 'BSCS-2023-022', email: 'ali.hassan@student.gpgc.edu.pk', semester: 3, program: 'BS Computer Science', status: 'active', phone: '+92-312-3456789', attendance: 78 },
    { id: 4, name: 'Maryam Noor', rollNo: 'BSIT-2022-008', email: 'maryam@student.gpgc.edu.pk', semester: 5, program: 'BS Information Technology', status: 'active', phone: '+92-313-4567890', attendance: 88 },
    { id: 5, name: 'Bilal Ahmed', rollNo: 'BSCS-2021-045', email: 'bilal@student.gpgc.edu.pk', semester: 7, program: 'BS Computer Science', status: 'inactive', phone: '+92-314-5678901', attendance: 65 },
    { id: 6, name: 'Zainab Fatima', rollNo: 'BSCS-2024-003', email: 'zainab@student.gpgc.edu.pk', semester: 1, program: 'BS Computer Science', status: 'active', phone: '+92-315-6789012', attendance: 95 },
    { id: 7, name: 'Omar Farooq', rollNo: 'BSIT-2023-011', email: 'omar@student.gpgc.edu.pk', semester: 3, program: 'BS Information Technology', status: 'active', phone: '+92-316-7890123', attendance: 82 },
    { id: 8, name: 'Hira Malik', rollNo: 'BSCS-2022-019', email: 'hira@student.gpgc.edu.pk', semester: 5, program: 'BS Computer Science', status: 'active', phone: '+92-317-8901234', attendance: 91 },
];

// Mock Semesters
export const mockSemesters = [
    { id: 1, name: 'Semester 1', students: 45, teachers: 8, subjects: ['Introduction to Computing', 'Calculus I', 'English I', 'Islamic Studies'] },
    { id: 2, name: 'Semester 2', students: 42, teachers: 7, subjects: ['Programming Fundamentals', 'Calculus II', 'English II', 'Pakistan Studies'] },
    { id: 3, name: 'Semester 3', students: 38, teachers: 6, subjects: ['Data Structures', 'Discrete Mathematics', 'Digital Logic Design', 'OOP'] },
    { id: 4, name: 'Semester 4', students: 35, teachers: 6, subjects: ['Database Systems', 'Computer Architecture', 'Software Engineering', 'Linear Algebra'] },
    { id: 5, name: 'Semester 5', students: 32, teachers: 5, subjects: ['Operating Systems', 'Computer Networks', 'Design & Analysis of Algorithms', 'Web Engineering'] },
    { id: 6, name: 'Semester 6', students: 30, teachers: 5, subjects: ['Compiler Construction', 'Artificial Intelligence', 'Information Security', 'Mobile App Development'] },
    { id: 7, name: 'Semester 7', students: 28, teachers: 4, subjects: ['Machine Learning', 'Cloud Computing', 'Professional Practices', 'Final Year Project I'] },
    { id: 8, name: 'Semester 8', students: 25, teachers: 4, subjects: ['Deep Learning', 'Distributed Systems', 'Entrepreneurship', 'Final Year Project II'] },
];

// Mock Attendance Records
export const mockAttendance = [
    { id: 1, studentId: 1, date: '2024-01-15', status: 'present', subject: 'Data Structures' },
    { id: 2, studentId: 1, date: '2024-01-16', status: 'present', subject: 'OOP' },
    { id: 3, studentId: 1, date: '2024-01-17', status: 'absent', subject: 'Digital Logic Design' },
    { id: 4, studentId: 2, date: '2024-01-15', status: 'present', subject: 'Data Structures' },
    { id: 5, studentId: 2, date: '2024-01-16', status: 'present', subject: 'OOP' },
    { id: 6, studentId: 2, date: '2024-01-17', status: 'present', subject: 'Digital Logic Design' },
];

// Mock Tests
export const mockTests = [
    { id: 1, title: 'Mid Term - Data Structures', semester: 3, subject: 'Data Structures', date: '2024-02-15', totalMarks: 50, type: 'midterm', status: 'completed' },
    { id: 2, title: 'Quiz 1 - OOP Concepts', semester: 3, subject: 'OOP', date: '2024-02-10', totalMarks: 20, type: 'quiz', status: 'completed' },
    { id: 3, title: 'Final Term - Database Systems', semester: 4, subject: 'Database Systems', date: '2024-06-20', totalMarks: 100, type: 'final', status: 'upcoming' },
    { id: 4, title: 'Assignment 2 - Algorithm Analysis', semester: 5, subject: 'Design & Analysis of Algorithms', date: '2024-03-01', totalMarks: 30, type: 'assignment', status: 'active' },
];

// Mock Homework
export const mockHomework = [
    { id: 1, title: 'Binary Search Tree Implementation', semester: 3, subject: 'Data Structures', dueDate: '2024-02-20', status: 'pending', submissions: 25, total: 38 },
    { id: 2, title: 'SQL Query Practice', semester: 4, subject: 'Database Systems', dueDate: '2024-02-18', status: 'active', submissions: 30, total: 35 },
    { id: 3, title: 'Network Protocol Analysis', semester: 5, subject: 'Computer Networks', dueDate: '2024-02-25', status: 'pending', submissions: 10, total: 32 },
    { id: 4, title: 'OOP Design Patterns', semester: 3, subject: 'OOP', dueDate: '2024-02-15', status: 'completed', submissions: 38, total: 38 },
];

// Mock Results
export const mockResults = [
    { id: 1, subject: 'Data Structures', type: 'midterm', obtained: 42, total: 50, grade: 'A' },
    { id: 2, subject: 'OOP', type: 'quiz', obtained: 18, total: 20, grade: 'A' },
    { id: 3, subject: 'Digital Logic Design', type: 'assignment', obtained: 28, total: 30, grade: 'A' },
    { id: 4, subject: 'Discrete Mathematics', type: 'midterm', obtained: 38, total: 50, grade: 'B' },
    { id: 5, subject: 'Data Structures', type: 'assignment', obtained: 25, total: 30, grade: 'A' },
    { id: 6, subject: 'OOP', type: 'midterm', obtained: 40, total: 50, grade: 'A' },
];

// Mock Chat Messages
export const mockChatMessages = [
    { id: 1, senderId: 2, receiverId: 1, message: 'Hello sir, I have a question about the assignment.', timestamp: '2024-02-10T10:30:00' },
    { id: 2, senderId: 1, receiverId: 2, message: 'Sure, what would you like to know?', timestamp: '2024-02-10T10:35:00' },
    { id: 3, senderId: 2, receiverId: 1, message: 'Can we extend the deadline by 2 days?', timestamp: '2024-02-10T10:36:00' },
    { id: 4, senderId: 1, receiverId: 2, message: 'I will consider it. Let me discuss with HOD.', timestamp: '2024-02-10T10:40:00' },
];

// Dashboard Stats
export const dashboardStats = {
    admin: {
        totalTeachers: 24,
        totalStudents: 275,
        totalSemesters: 8,
        activeClasses: 32,
        pendingApprovals: 5,
        recentEnrollments: 12,
    },
    teacher: {
        assignedSemesters: 3,
        totalStudents: 95,
        pendingEvaluations: 8,
        upcomingTests: 2,
        submittedHomework: 45,
    },
    student: {
        semester: 3,
        attendance: 85,
        pendingTests: 2,
        homeworkDue: 3,
        averageGrade: 'A',
    },
};

// Chart Data
export const enrollmentTrends = [
    { month: 'Jan', students: 250 },
    { month: 'Feb', students: 260 },
    { month: 'Mar', students: 265 },
    { month: 'Apr', students: 270 },
    { month: 'May', students: 268 },
    { month: 'Jun', students: 275 },
];

export const departmentDistribution = [
    { name: 'Computer Science', value: 120, color: '#1e3a5f' },
    { name: 'Mathematics', value: 45, color: '#722f37' },
    { name: 'Physics', value: 35, color: '#c9a227' },
    { name: 'Chemistry', value: 30, color: '#10b981' },
    { name: 'English', value: 25, color: '#3b82f6' },
    { name: 'Economics', value: 20, color: '#8b5cf6' },
];

export const attendanceData = [
    { day: 'Mon', present: 85, absent: 15 },
    { day: 'Tue', present: 88, absent: 12 },
    { day: 'Wed', present: 82, absent: 18 },
    { day: 'Thu', present: 90, absent: 10 },
    { day: 'Fri', present: 75, absent: 25 },
];
