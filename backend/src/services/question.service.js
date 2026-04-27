/**
 * Question Service — CRUD for exam questions
 */

const pool = require('../config/db');

/**
 * Get all questions for an exam.
 * Admin sees correct_option; students see it only in results context.
 */
async function getByExamId(examId, includeAnswer = false) {
  const cols = includeAnswer
    ? '*'
    : 'id, exam_id, question_text, option_a, option_b, option_c, option_d, marks';
  const [rows] = await pool.query(`SELECT ${cols} FROM questions WHERE exam_id = ? ORDER BY id`, [examId]);
  return rows;
}

/**
 * Get a single question.
 */
async function getById(id) {
  const [rows] = await pool.query('SELECT * FROM questions WHERE id = ?', [id]);
  if (rows.length === 0) {
    const err = new Error('Question not found');
    err.status = 404;
    throw err;
  }
  return rows[0];
}

/**
 * Add a question to an exam and update exam total marks.
 */
async function create(examId, data) {
  const { question_text, option_a, option_b, option_c, option_d, correct_option, marks } = data;
  const [result] = await pool.query(
    `INSERT INTO questions (exam_id, question_text, option_a, option_b, option_c, option_d, correct_option, marks)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [examId, question_text, option_a, option_b, option_c, option_d, correct_option, marks || 1]
  );

  // Update exam total marks
  await recalcTotalMarks(examId);

  return getById(result.insertId);
}

/**
 * Update a question.
 */
async function update(id, data) {
  const question = await getById(id);
  const fields = [];
  const values = [];

  for (const key of ['question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_option', 'marks']) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }

  if (fields.length === 0) {
    return question;
  }

  values.push(id);
  await pool.query(`UPDATE questions SET ${fields.join(', ')} WHERE id = ?`, values);

  // Recalculate exam total marks if marks changed
  if (data.marks !== undefined) {
    await recalcTotalMarks(question.exam_id);
  }

  return getById(id);
}

/**
 * Delete a question.
 */
async function remove(id) {
  const question = await getById(id);
  await pool.query('DELETE FROM questions WHERE id = ?', [id]);
  await recalcTotalMarks(question.exam_id);
  return { message: 'Question deleted successfully' };
}

/**
 * Recalculate and update the total marks for an exam.
 */
async function recalcTotalMarks(examId) {
  const [rows] = await pool.query(
    'SELECT COALESCE(SUM(marks), 0) AS total FROM questions WHERE exam_id = ?',
    [examId]
  );
  await pool.query('UPDATE exams SET total_marks = ? WHERE id = ?', [rows[0].total, examId]);
}

module.exports = { getByExamId, getById, create, update, remove };
