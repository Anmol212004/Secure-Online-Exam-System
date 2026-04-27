/**
 * Exam Service — CRUD for exams
 */

const pool = require('../config/db');

/**
 * Get all exams. Admin sees all; students see only active exams.
 */
async function getAll(role) {
  const sql = role === 'admin'
    ? 'SELECT e.*, u.name AS creator_name FROM exams e JOIN users u ON e.created_by = u.id ORDER BY e.created_at DESC'
    : 'SELECT id, title, description, duration_minutes, total_marks, is_active FROM exams WHERE is_active = TRUE ORDER BY created_at DESC';
  const [rows] = await pool.query(sql);
  return rows;
}

/**
 * Get a single exam by ID.
 */
async function getById(id) {
  const [rows] = await pool.query(
    'SELECT e.*, u.name AS creator_name FROM exams e JOIN users u ON e.created_by = u.id WHERE e.id = ?',
    [id]
  );
  if (rows.length === 0) {
    const err = new Error('Exam not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

/**
 * Create a new exam.
 */
async function create(data, adminId) {
  const { title, description, duration_minutes, total_marks, negative_marking_ratio, pass_percentage, is_active } = data;
  const [result] = await pool.query(
    `INSERT INTO exams (title, description, duration_minutes, total_marks, negative_marking_ratio, pass_percentage, is_active, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [title, description || null, duration_minutes || 60, total_marks || 0, negative_marking_ratio || 0.25, pass_percentage || 40, is_active || false, adminId]
  );
  return getById(result.insertId);
}

/**
 * Update an exam.
 */
async function update(id, data) {
  const fields = [];
  const values = [];

  for (const key of ['title', 'description', 'duration_minutes', 'total_marks', 'negative_marking_ratio', 'pass_percentage', 'is_active']) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) {
    const err = new Error('No fields to update');
    err.status = 400;
    throw err;
  }

  values.push(id);
  await pool.query(`UPDATE exams SET ${fields.join(', ')} WHERE id = ?`, values);
  return getById(id);
}

/**
 * Delete an exam.
 */
async function remove(id) {
  const [result] = await pool.query('DELETE FROM exams WHERE id = ?', [id]);
  if (result.affectedRows === 0) {
    const err = new Error('Exam not found');
    err.status = 404;
    throw err;
  }
  return { message: 'Exam deleted successfully' };
}

module.exports = { getAll, getById, create, update, remove };
