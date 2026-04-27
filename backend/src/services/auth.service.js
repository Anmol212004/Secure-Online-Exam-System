/**
 * Auth Service — registration and login logic
 */

const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { generateToken } = require('../utils/jwt');

const SALT_ROUNDS = 12;

/**
 * Register a new student account.
 */
async function register({ name, email, password }) {
  // Check if email already exists
  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    const err = new Error('Email already registered');
    err.status = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, 'student']
  );

  const token = generateToken({ id: result.insertId, email, role: 'student' });
  return { id: result.insertId, name, email, role: 'student', token };
}

/**
 * Authenticate a user and return a JWT.
 */
async function login({ email, password }) {
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  if (rows.length === 0) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  return { id: user.id, name: user.name, email: user.email, role: user.role, token };
}

/**
 * Get user profile by ID.
 */
async function getProfile(userId) {
  const [rows] = await pool.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
    [userId]
  );
  if (rows.length === 0) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

module.exports = { register, login, getProfile };
