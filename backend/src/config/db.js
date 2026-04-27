/**
 * MySQL Connection Pool
 */

const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:               process.env.DB_HOST || 'localhost',
  port:        parseInt(process.env.DB_PORT || '3306', 10),
  user:               process.env.DB_USER || 'examuser',
  password:           process.env.DB_PASSWORD || 'securepassword',
  database:           process.env.DB_NAME || 'exam_system',
  waitForConnections: true,
  connectionLimit:    20,
  queueLimit:         0,
  charset:            'utf8mb4',
});

module.exports = pool;
