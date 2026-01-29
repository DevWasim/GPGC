const AuthService = require('../services/authService');
const ResponseHandler = require('../utils/responseHandler');

/**
 * Authentication Controller
 * Handles authentication-related HTTP requests
 */

class AuthController {
    /**
     * Login user
     * POST /api/auth/login
     */
    static async login(req, res, next) {
        try {
            const { email, password } = req.body;

            const result = await AuthService.login(email, password);

            return ResponseHandler.success(
                res,
                result,
                'Login successful',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Refresh access token
     * POST /api/auth/refresh
     */
    static async refreshToken(req, res, next) {
        try {
            const { refreshToken } = req.body;

            const tokens = await AuthService.refreshAccessToken(refreshToken);

            return ResponseHandler.success(
                res,
                tokens,
                'Token refreshed successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Logout user
     * POST /api/auth/logout
     * Requires authentication
     */
    static async logout(req, res, next) {
        try {
            await AuthService.logout(req.user.id);

            return ResponseHandler.success(
                res,
                null,
                'Logout successful',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Change password
     * POST /api/auth/change-password
     * Requires authentication
     */
    static async changePassword(req, res, next) {
        try {
            const { currentPassword, newPassword } = req.body;

            await AuthService.changePassword(
                req.user.id,
                currentPassword,
                newPassword
            );

            return ResponseHandler.success(
                res,
                null,
                'Password changed successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }

    /**
     * Get current user profile
     * GET /api/auth/me
     * Requires authentication
     */
    static async getCurrentUser(req, res, next) {
        try {
            return ResponseHandler.success(
                res,
                { user: req.user },
                'User profile retrieved successfully',
                200
            );
        } catch (error) {
            next(error);
        }
    }
}

module.exports = AuthController;
