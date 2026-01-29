/**
 * Helper Utility Functions
 */

/**
 * Calculate pagination parameters
 * @param {Number} page - Current page number
 * @param {Number} limit - Items per page
 * @param {Number} totalItems - Total number of items
 * @returns {Object} Pagination info
 */
const getPagination = (page = 1, limit = 10, totalItems = 0) => {
    const offset = (page - 1) * limit;
    const totalPages = Math.ceil(totalItems / limit);

    return {
        page: parseInt(page),
        limit: parseInt(limit),
        offset,
        totalPages,
        totalItems,
    };
};

/**
 * Extract pagination params from query
 * @param {Object} query - Express request query
 * @returns {Object} Page and limit
 */
const extractPaginationParams = (query) => {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    // Limit maximum items per page to prevent abuse
    const maxLimit = Math.min(limit, 100);

    return { page, limit: maxLimit };
};

/**
 * Format date to YYYY-MM-DD
 * @param {Date} date - Date object
 * @returns {String} Formatted date
 */
const formatDate = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

/**
 * Sanitize user object (remove sensitive data)
 * @param {Object} user - User object
 * @returns {Object} Sanitized user
 */
const sanitizeUser = (user) => {
    if (!user) return null;

    const userObj = user.toJSON ? user.toJSON() : user;
    const { password, refresh_token, ...sanitized } = userObj;
    return sanitized;
};

/**
 * Calculate grade from percentage
 * @param {Number} percentage - Percentage score
 * @returns {String} Grade letter
 */
const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 85) return 'A';
    if (percentage >= 80) return 'B+';
    if (percentage >= 75) return 'B';
    if (percentage >= 70) return 'C+';
    if (percentage >= 65) return 'C';
    if (percentage >= 60) return 'D';
    if (percentage >= 50) return 'E';
    return 'F';
};

/**
 * Check if date is in the past
 * @param {Date|String} date - Date to check
 * @returns {Boolean}
 */
const isPastDate = (date) => {
    return new Date(date) < new Date();
};

/**
 * Generate unique filename
 * @param {String} originalName - Original filename
 * @returns {String} Unique filename
 */
const generateUniqueFilename = (originalName) => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000);
    const ext = originalName.split('.').pop();
    const name = originalName.split('.').slice(0, -1).join('.');
    return `${name}-${timestamp}-${random}.${ext}`;
};

module.exports = {
    getPagination,
    extractPaginationParams,
    formatDate,
    sanitizeUser,
    calculateGrade,
    isPastDate,
    generateUniqueFilename,
};
