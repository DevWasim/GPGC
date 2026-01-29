const { verifyAccessToken } = require('../utils/jwtUtils');
const { AuthenticationError } = require('../utils/errors');
const { User } = require('../models');
const { sanitizeUser } = require('../utils/helpers');

/**
 * Authentication Middleware
 * Verifies JWT access token and attaches user to request
 */
const authenticate = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AuthenticationError('No token provided');
        }

        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = verifyAccessToken(token);

        // Fetch user from database
        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ['password', 'refresh_token'] },
        });

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        // Check if user is active
        if (user.status !== 'active') {
            throw new AuthenticationError('User account is inactive');
        }

        // Attach user to request
        req.user = sanitizeUser(user);

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = authenticate;
