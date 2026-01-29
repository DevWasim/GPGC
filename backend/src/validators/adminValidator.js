const Joi = require('joi');

/**
 * Admin Request Validators
 */

// User Management
const createUserSchema = Joi.object({
    name: Joi.string().min(3).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('admin', 'teacher', 'student').required(),
    status: Joi.string().valid('active', 'inactive').default('active'),
    // Teacher-specific fields
    designation: Joi.when('role', {
        is: 'teacher',
        then: Joi.string().required(),
        otherwise: Joi.forbidden(),
    }),
    department: Joi.when('role', {
        is: 'teacher',
        then: Joi.string().optional(),
        otherwise: Joi.forbidden(),
    }),
    phone: Joi.string().optional(),
    // Student-specific fields
    semester_id: Joi.when('role', {
        is: 'student',
        then: Joi.number().integer().positive().required(),
        otherwise: Joi.forbidden(),
    }),
    roll_no: Joi.when('role', {
        is: 'student',
        then: Joi.string().required(),
        otherwise: Joi.forbidden(),
    }),
    program: Joi.when('role', {
        is: 'student',
        then: Joi.string().required(),
        otherwise: Joi.forbidden(),
    }),
});

const updateUserSchema = Joi.object({
    name: Joi.string().min(3).max(100),
    email: Joi.string().email(),
    status: Joi.string().valid('active', 'inactive'),
    phone: Joi.string().optional(),
    designation: Joi.string(), // For teachers
    department: Joi.string().optional(), // For teachers
    semester_id: Joi.number().integer().positive(), // For students
    roll_no: Joi.string().optional(), // For students
    program: Joi.string().optional(), // For students
}).min(1);

const updatePasswordSchema = Joi.object({
    password: Joi.string().min(6).required(),
});

// Semester Management
const createSemesterSchema = Joi.object({
    name: Joi.string().min(1).max(50).required(),
});

const updateSemesterSchema = Joi.object({
    name: Joi.string().min(1).max(50).required(),
});

// Subject Management
const createSubjectSchema = Joi.object({
    name: Joi.string().min(2).max(100).required(),
    code: Joi.string().max(20).optional(),
    credit_hours: Joi.number().integer().min(1).max(6).optional().default(3),
    semester_id: Joi.number().integer().positive().required(),
});

const updateSubjectSchema = Joi.object({
    name: Joi.string().min(2).max(100),
    code: Joi.string().max(20),
    credit_hours: Joi.number().integer().min(1).max(6),
    semester_id: Joi.number().integer().positive(),
}).min(1);

// Teacher-Semester Assignment
const assignTeacherSchema = Joi.object({
    teacher_id: Joi.number().integer().positive().required(),
    semester_id: Joi.number().integer().positive().required(),
});

const removeTeacherSchema = Joi.object({
    teacher_id: Joi.number().integer().positive().required(),
    semester_id: Joi.number().integer().positive().required(),
});

// ID Parameter Validation
const idParamSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
});

module.exports = {
    createUserSchema,
    updateUserSchema,
    updatePasswordSchema,
    createSemesterSchema,
    updateSemesterSchema,
    createSubjectSchema,
    updateSubjectSchema,
    assignTeacherSchema,
    removeTeacherSchema,
    idParamSchema,
};
