const Joi = require('joi');

/**
 * Teacher Request Validators
 */

// Attendance
const markAttendanceSchema = Joi.object({
    semester_id: Joi.number().integer().positive().required(),
    subject_id: Joi.number().integer().positive().required(),
    date: Joi.date().iso().required(),
    attendance: Joi.array().items(
        Joi.object({
            student_id: Joi.number().integer().positive().required(),
            status: Joi.string().valid('present', 'absent').required(),
        })
    ).min(1).required(),
});

// Tests
const createTestSchema = Joi.object({
    title: Joi.string().min(3).max(200).required(),
    subject_id: Joi.number().integer().positive().required(),
    semester_id: Joi.number().integer().positive().required(),
    type: Joi.string().valid('quiz', 'midterm', 'final', 'assignment').required(),
    total_marks: Joi.number().integer().positive().min(1).max(1000).required(),
    due_date: Joi.date().iso().optional(),
});

const updateTestSchema = Joi.object({
    title: Joi.string().min(3).max(200),
    type: Joi.string().valid('quiz', 'midterm', 'final', 'assignment'),
    total_marks: Joi.number().integer().positive().min(1).max(1000),
    due_date: Joi.date().iso(),
}).min(1);

const gradeTestSchema = Joi.object({
    submissions: Joi.array().items(
        Joi.object({
            student_id: Joi.number().integer().positive().required(),
            obtained_marks: Joi.number().min(0).required(),
        })
    ).min(1).required(),
});

// Homework
const createHomeworkSchema = Joi.object({
    title: Joi.string().min(3).max(200).required(),
    subject_id: Joi.number().integer().positive().required(),
    semester_id: Joi.number().integer().positive().required(),
    due_date: Joi.date().iso().required(),
    description: Joi.string().max(1000).optional(),
});

const updateHomeworkSchema = Joi.object({
    title: Joi.string().min(3).max(200),
    due_date: Joi.date().iso(),
    description: Joi.string().max(1000),
}).min(1);

const gradeHomeworkSchema = Joi.object({
    submission_id: Joi.number().integer().positive().required(),
    grade: Joi.string().valid('A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'E', 'F').required(),
    feedback: Joi.string().max(500).optional(),
});

// ID Parameters
const idParamSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
});

const semesterIdParamSchema = Joi.object({
    semesterId: Joi.number().integer().positive().required(),
});

module.exports = {
    markAttendanceSchema,
    createTestSchema,
    updateTestSchema,
    gradeTestSchema,
    createHomeworkSchema,
    updateHomeworkSchema,
    gradeHomeworkSchema,
    idParamSchema,
    semesterIdParamSchema,
};
