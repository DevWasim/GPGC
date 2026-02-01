/**
 * Teacher Service
 * Frontend API calls for teacher operations
 */

import api from '../utils/api';

const TeacherService = {
    // Dashboard
    getDashboardStats: async () => {
        const response = await api.get('/teacher/dashboard');
        return response.data.data;
    },

    // Semesters
    getSemesters: async () => {
        const response = await api.get('/teacher/semesters');
        return response.data.data;
    },

    getSemesterStudents: async (semesterId) => {
        const response = await api.get(`/teacher/semesters/${semesterId}/students`);
        return response.data.data;
    },

    getSemesterSubjects: async (semesterId) => {
        const response = await api.get(`/teacher/semesters/${semesterId}/subjects`);
        return response.data.data;
    },

    downloadAttendanceReport: async (params) => {
        const response = await api.get('/teacher/attendance/report', {
            params,
            responseType: 'blob' // Important for file download
        });
        return response.data;
    },

    // Attendance
    markAttendance: async (data) => {
        const response = await api.post('/teacher/attendance', data);
        return response.data.data;
    },

    getAttendance: async (params = {}) => {
        const response = await api.get('/teacher/attendance', { params });
        return response.data.data;
    },

    // Tests
    createTest: async (data) => {
        const response = await api.post('/teacher/tests', data);
        return response.data.data;
    },

    getTests: async (params = {}) => {
        const response = await api.get('/teacher/tests', { params });
        return response.data.data;
    },

    getTest: async (testId) => {
        const response = await api.get(`/teacher/tests/${testId}`);
        return response.data.data;
    },

    updateTest: async (testId, data) => {
        const response = await api.put(`/teacher/tests/${testId}`, data);
        return response.data.data;
    },

    deleteTest: async (testId) => {
        const response = await api.delete(`/teacher/tests/${testId}`);
        return response.data.data;
    },

    gradeTest: async (testId, submissions) => {
        const response = await api.post(`/teacher/tests/${testId}/grade`, { submissions });
        return response.data.data;
    },

    // Homework
    createHomework: async (data) => {
        const response = await api.post('/teacher/homeworks', data);
        return response.data.data;
    },

    getHomeworks: async (params = {}) => {
        const response = await api.get('/teacher/homeworks', { params });
        return response.data.data;
    },

    getHomework: async (homeworkId) => {
        const response = await api.get(`/teacher/homeworks/${homeworkId}`);
        return response.data.data;
    },

    updateHomework: async (homeworkId, data) => {
        const response = await api.put(`/teacher/homeworks/${homeworkId}`, data);
        return response.data.data;
    },

    deleteHomework: async (homeworkId) => {
        const response = await api.delete(`/teacher/homeworks/${homeworkId}`);
        return response.data.data;
    },
};

export default TeacherService;
