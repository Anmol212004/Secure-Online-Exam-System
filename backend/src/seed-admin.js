/**
 * Seed Admin User
 * Run: node src/seed-admin.js
 *
 * Creates (or updates) the admin account:
 *   email:    admin@exam.com
 *   password: Admin@123
 */

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./config/db');

const ADMIN_EMAIL = 'admin@exam.com';
const ADMIN_PASSWORD = 'Admin@123';
const ADMIN_NAME = 'System Admin';

(async () => {
  try {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    // Check if admin already exists
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [ADMIN_EMAIL]);

    if (existing.length > 0) {
      // Update the password hash
      await pool.query('UPDATE users SET password_hash = ?, role = ? WHERE email = ?', [passwordHash, 'admin', ADMIN_EMAIL]);
      console.log(`✅ Admin user updated (id=${existing[0].id})`);
    } else {
      // Insert new admin
      const [result] = await pool.query(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [ADMIN_NAME, ADMIN_EMAIL, passwordHash, 'admin']
      );
      console.log(`✅ Admin user created (id=${result.insertId})`);
    }

    // Verify the password works
    const [rows] = await pool.query('SELECT password_hash FROM users WHERE email = ?', [ADMIN_EMAIL]);
    const valid = await bcrypt.compare(ADMIN_PASSWORD, rows[0].password_hash);
    console.log(`🔐 Password verification: ${valid ? 'PASS ✅' : 'FAIL ❌'}`);

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
})();
