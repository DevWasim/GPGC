import api from '../utils/api';
import {
    mockUsers,
    mockTeachers,
    mockStudents,
    mockSemesters,
    dashboardStats
} from '../data/mockData';

const AdminService = {
    // User Management
    getUsers: async (params) => {
        try {
            const response = await api.get('/admin/users', { params });
            const data = response.data.data;
            // Handle array vs object return from backend (pagination)
            if (Array.isArray(data)) {
                return { users: data, pagination: {} };
            }
            return data || { users: [] };
        } catch (error) {
            console.error('API Error in getUsers:', error);
            throw error;
        }
    },

    createUser: async (userData) => {
        const response = await api.post('/admin/users', userData);
        return response.data.data;
    },

    updateUser: async (id, userData) => {
        const response = await api.put(`/admin/users/${id}`, userData);
        return response.data.data;
    },

    deleteUser: async (id) => {
        const response = await api.delete(`/admin/users/${id}`);
        return response.data.data;
    },

    // Semester Management
    getSemesters: async () => {
        try {
            const response = await api.get('/admin/semesters');
            const data = response.data.data;
            if (Array.isArray(data)) return { semesters: data }; // Normalize
            return data || { semesters: [] };
        } catch (error) {
            console.error('API Error in getSemesters:', error);
            throw error;
        }
    },

    createSemester: async (data) => {
        const response = await api.post('/admin/semesters', data);
        return response.data.data;
    },

    updateSemester: async (id, data) => {
        const response = await api.put(`/admin/semesters/${id}`, data);
        return response.data.data;
    },

    deleteSemester: async (id) => {
        const response = await api.delete(`/admin/semesters/${id}`);
        return response.data.data;
    },

    // Subject Management
    createSubject: async (data) => {
        const response = await api.post('/admin/subjects', data);
        return response.data.data;
    },

    updateSubject: async (id, data) => {
        const response = await api.put(`/admin/subjects/${id}`, data);
        return response.data.data;
    },

    deleteSubject: async (id) => {
        const response = await api.delete(`/admin/subjects/${id}`);
        return response.data.data;
    },

    getTeacherSemesters: async (teacherId) => {
        try {
            const response = await api.get(`/admin/teachers/${teacherId}/semesters`);
            // Ensure we return { semesters: [...] } structure
            const data = response.data.data;
            if (Array.isArray(data)) {
                return { semesters: data };
            }
            return data;
        } catch (error) {
            console.error('API Error in getTeacherSemesters:', error);
            throw error;
        }
    },

    assignTeacherToSemester: async (data) => {
        const response = await api.post('/admin/teacher-semester', data);
        return response.data.data;
    },

    removeTeacherFromSemester: async (data) => {
        const response = await api.delete('/admin/teacher-semester', { data });
        return response.data.data;
    },

    getStats: async () => {
        try {
            const response = await api.get('/admin/stats');
            return response.data.data;
        } catch (error) {
            console.error('API Error in getStats:', error);
            throw error;
        }
    },

    getAuditLogs: async (params) => {
        try {
            const response = await api.get('/admin/audit-logs', { params });
            return response.data.data;
        } catch (error) {
            console.error('API Error in getAuditLogs:', error);
            throw error;
        }
    }
};

export default AdminService;
