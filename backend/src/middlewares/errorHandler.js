const ResponseHandler = require('../utils/responseHandler');

/**
 * Global Error Handler Middleware
 * Catches all errors and sends standardized error responses
 */
const errorHandler = (err, req, res, next) => {
    // Log error for debugging (in production, use proper logging service)
    if (process.env.NODE_ENV === 'development') {
        console.error('Error:', err);
    }

    // Operational errors (known errors)
    if (err.isOperational) {
        return ResponseHandler.error(res, err.message, err.statusCode);
    }

    // Sequelize validation errors
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
        const errors = err.errors.map(e => ({
            field: e.path,
            message: e.message,
        }));
        return ResponseHandler.validationError(res, errors);
    }

    // Sequelize database errors
    if (err.name === 'SequelizeDatabaseError') {
        const message = process.env.NODE_ENV === 'development' ? err.message : 'Database operation failed';
        return ResponseHandler.error(res, message, 500);
    }

    // Sequelize foreign key constraint error
    if (err.name === 'SequelizeForeignKeyConstraintError') {
        return ResponseHandler.error(res, 'Invalid reference to related resource', 400);
    }

    // JWT errors (should be caught earlier, but as fallback)
    if (err.name === 'JsonWebTokenError') {
        return ResponseHandler.error(res, 'Invalid token', 401);
    }

    if (err.name === 'TokenExpiredError') {
        return ResponseHandler.error(res, 'Token expired', 401);
    }

    // Default to 500 server error for unknown errors
    // Don't expose error details in production
    const message = process.env.NODE_ENV === 'development'
        ? err.message
        : 'Internal server error';

    return ResponseHandler.error(res, message, 500);
};

/**
 * 404 Not Found Handler
 * Catches all undefined routes
 */
const notFoundHandler = (req, res) => {
    return ResponseHandler.error(
        res,
        `Route ${req.method} ${req.originalUrl} not found`,
        404
    );
};

module.exports = {
    errorHandler,
    notFoundHandler,
};
