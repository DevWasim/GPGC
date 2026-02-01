const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const authenticate = require('../middlewares/authenticate');
const { validate } = require('../middlewares/validate');
const {
    loginSchema,
    refreshTokenSchema,
    changePasswordSchema,
} = require('../validators/authValidator');

/**
 * Authentication Routes
 * Base path: /api/auth
 */

// Public routes
router.post('/login', validate(loginSchema), AuthController.login);
router.post('/refresh', validate(refreshTokenSchema), AuthController.refreshToken);

// Protected routes (require authentication)
router.post('/logout', authenticate, AuthController.logout);
router.post('/change-password', authenticate, validate(changePasswordSchema), AuthController.changePassword);
router.get('/me', authenticate, AuthController.getCurrentUser);

module.exports = router;
