const { User, Teacher, Student } = require('../models');
const { generateTokens, verifyRefreshToken } = require('../utils/jwtUtils');
const { AuthenticationError, NotFoundError } = require('../utils/errors');
const { sanitizeUser } = require('../utils/helpers');

/**
 * Authentication Service
 * Business logic for authentication operations
 */

class AuthService {
    /**
     * Login user
     * @param {String} email - User email
     * @param {String} password - User password
     * @returns {Object} { user, tokens }
     */
    static async login(email, password) {
        // Find user by email
        const user = await User.findOne({ where: { email } });

        if (!user) {
            throw new AuthenticationError('Invalid email or password');
        }

        // Check if user is active
        if (user.status !== 'active') {
            throw new AuthenticationError('Your account has been deactivated');
        }

        // Verify password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            throw new AuthenticationError('Invalid email or password');
        }

        // Generate tokens
        const tokens = generateTokens(user);

        // Save refresh token to database
        user.refresh_token = tokens.refreshToken;
        await user.save();

        // Get additional profile data based on role
        let profileData = null;
        if (user.role === 'teacher') {
            profileData = await Teacher.findOne({
                where: { user_id: user.id },
                attributes: ['id', 'designation'],
            });
        } else if (user.role === 'student') {
            profileData = await Student.findOne({
                where: { user_id: user.id },
                attributes: ['id', 'semester_id'],
            });
        }

        return {
            user: {
                ...sanitizeUser(user),
                profile: profileData,
            },
            tokens,
        };
    }

    /**
     * Refresh access token
     * @param {String} refreshToken - Refresh token
     * @returns {Object} { accessToken, refreshToken }
     */
    static async refreshAccessToken(refreshToken) {
        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);

        // Find user
        const user = await User.findByPk(decoded.id);

        if (!user) {
            throw new AuthenticationError('User not found');
        }

        // Check if refresh token matches the one in database
        if (user.refresh_token !== refreshToken) {
            throw new AuthenticationError('Invalid refresh token');
        }

        // Check if user is active
        if (user.status !== 'active') {
            throw new AuthenticationError('User account is inactive');
        }

        // Generate new tokens (token rotation)
        const tokens = generateTokens(user);

        // Update refresh token in database
        user.refresh_token = tokens.refreshToken;
        await user.save();

        return tokens;
    }

    /**
     * Logout user
     * @param {Number} userId - User ID
     */
    static async logout(userId) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new NotFoundError('User not found');
        }

        // Clear refresh token
        user.refresh_token = null;
        await user.save();

        return true;
    }

    /**
     * Change password
     * @param {Number} userId - User ID
     * @param {String} currentPassword - Current password
     * @param {String} newPassword - New password
     */
    static async changePassword(userId, currentPassword, newPassword) {
        const user = await User.findByPk(userId);

        if (!user) {
            throw new NotFoundError('User not found');
        }

        // Verify current password
        const isPasswordValid = await user.comparePassword(currentPassword);

        if (!isPasswordValid) {
            throw new AuthenticationError('Current password is incorrect');
        }

        // Update password (will be hashed by model hook)
        user.password = newPassword;
        await user.save();

        return true;
    }
}

module.exports = AuthService;
