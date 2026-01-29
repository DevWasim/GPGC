const Joi = require('joi');

/**
 * Student Request Validators
 */

// Test Submission
const submitTestSchema = Joi.object({
    obtained_marks: Joi.number().min(0).optional(), // Teacher will grade, this is optional
});

// Homework Submission
const submitHomeworkSchema = Joi.object({
    submission_text: Joi.string().max(5000).optional(),
    file_path: Joi.string().max(500).optional(), // For file uploads
}).or('submission_text', 'file_path'); // At least one required

// ID Parameters
const idParamSchema = Joi.object({
    id: Joi.number().integer().positive().required(),
});

module.exports = {
    submitTestSchema,
    submitHomeworkSchema,
    idParamSchema,
};
