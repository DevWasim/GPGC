const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');
const { AuthenticationError } = require('./errors');

/**
 * JWT Utility Functions
 * Handles token generation and verification
 */

/**
 * Generate access token
 * @param {Object} payload - Token payload (user info)
 * @returns {String} JWT access token
 */
const generateAccessToken = (payload) => {
    return jwt.sign(payload, jwtConfig.accessSecret, {
        expiresIn: jwtConfig.accessExpires,
    });
};

/**
 * Generate refresh token
 * @param {Object} payload - Token payload (user info)
 * @returns {String} JWT refresh token
 */
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, jwtConfig.refreshSecret, {
        expiresIn: jwtConfig.refreshExpires,
    });
};

/**
 * Verify access token
 * @param {String} token - JWT access token
 * @returns {Object} Decoded payload
 * @throws {AuthenticationError}
 */
const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, jwtConfig.accessSecret);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new AuthenticationError('Access token has expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw new AuthenticationError('Invalid access token');
        }
        throw new AuthenticationError('Token verification failed');
    }
};

/**
 * Verify refresh token
 * @param {String} token - JWT refresh token
 * @returns {Object} Decoded payload
 * @throws {AuthenticationError}
 */
const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, jwtConfig.refreshSecret);
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            throw new AuthenticationError('Refresh token has expired');
        }
        if (error.name === 'JsonWebTokenError') {
            throw new AuthenticationError('Invalid refresh token');
        }
        throw new AuthenticationError('Token verification failed');
    }
};

/**
 * Generate both access and refresh tokens
 * @param {Object} user - User object
 * @returns {Object} { accessToken, refreshToken }
 */
const generateTokens = (user) => {
    const payload = {
        id: user.id,
        email: user.email,
        role: user.role,
    };

    return {
        accessToken: generateAccessToken(payload),
        refreshToken: generateRefreshToken(payload),
    };
};

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
    generateTokens,
};
