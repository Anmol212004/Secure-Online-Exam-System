/**
 * JWT Token Utilities
 */

const jwt = require('jsonwebtoken');

const SECRET     = process.env.JWT_SECRET || 'default_dev_secret';
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Generate a JWT token for a user.
 * @param {{ id: number, email: string, role: string }} payload
 * @returns {string}
 */
function generateToken(payload) {
  return jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    SECRET,
    { expiresIn: EXPIRES_IN }
  );
}

/**
 * Verify and decode a JWT token.
 * @param {string} token
 * @returns {{ id: number, email: string, role: string }}
 */
function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

module.exports = { generateToken, verifyToken };
