/**
 * Result Controller — view results and analytics
 */

const pool = require('../config/db');

/**
 * Get result for a specific attempt.
 */
async function getResultByAttempt(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, a.user_id, a.exam_id, a.started_at, a.submitted_at, e.title AS exam_title, e.pass_percentage,
              u.name AS student_name, u.email AS student_email
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       JOIN exams e ON a.exam_id = e.id
       JOIN users u ON a.user_id = u.id
       WHERE r.attempt_id = ?`,
      [req.params.attemptId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Result not found' });
    }

    // Students can only see their own results
    if (req.user.role === 'student' && rows[0].user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    res.json({ success: true, data: rows[0] });
  } catch (err) { next(err); }
}

/**
 * Get all results for an exam (admin only).
 */
async function getResultsByExam(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, a.user_id, a.started_at, a.submitted_at, u.name AS student_name, u.email AS student_email
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE a.exam_id = ?
       ORDER BY r.percentage DESC`,
      [req.params.examId]
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

/**
 * Get analytics for an exam (admin only).
 */
async function getAnalytics(req, res, next) {
  try {
    const examId = req.params.examId;

    // Get exam info
    const [examRows] = await pool.query('SELECT * FROM exams WHERE id = ?', [examId]);
    if (examRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }
    const exam = examRows[0];

    // Aggregate stats
    const [stats] = await pool.query(
      `SELECT
        COUNT(*) AS totalAttempts,
        ROUND(AVG(r.percentage), 2) AS avgPercentage,
        MAX(r.percentage) AS maxPercentage,
        MIN(r.percentage) AS minPercentage,
        ROUND(AVG(r.score), 2) AS avgScore,
        MAX(r.score) AS maxScore,
        SUM(CASE WHEN r.percentage >= ? THEN 1 ELSE 0 END) AS totalPassed,
        SUM(CASE WHEN r.percentage < ? THEN 1 ELSE 0 END) AS totalFailed
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       WHERE a.exam_id = ?`,
      [exam.pass_percentage, exam.pass_percentage, examId]
    );

    // Score distribution (buckets: 0-10, 10-20, ..., 90-100)
    const [distribution] = await pool.query(
      `SELECT
        FLOOR(r.percentage / 10) * 10 AS bucket_start,
        COUNT(*) AS count
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       WHERE a.exam_id = ?
       GROUP BY bucket_start
       ORDER BY bucket_start`,
      [examId]
    );

    // Cheat logs count (aggregate)
    const [cheatStats] = await pool.query(
      `SELECT cl.event_type, COUNT(*) AS count
       FROM cheat_logs cl
       JOIN attempts a ON cl.attempt_id = a.id
       WHERE a.exam_id = ?
       GROUP BY cl.event_type`,
      [examId]
    );

    // Per-student cheat log details
    const [cheatDetails] = await pool.query(
      `SELECT u.name AS student_name, u.email AS student_email,
              cl.event_type, cl.details, cl.created_at
       FROM cheat_logs cl
       JOIN attempts a ON cl.attempt_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE a.exam_id = ?
       ORDER BY cl.created_at DESC`,
      [examId]
    );

    // Per-student cheat summary (total events per student)
    const [cheatByStudent] = await pool.query(
      `SELECT u.name AS student_name, u.email AS student_email,
              cl.event_type, COUNT(*) AS count
       FROM cheat_logs cl
       JOIN attempts a ON cl.attempt_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE a.exam_id = ?
       GROUP BY u.id, u.name, u.email, cl.event_type
       ORDER BY u.name, cl.event_type`,
      [examId]
    );

    // Student-level results
    const [students] = await pool.query(
      `SELECT u.name, u.email, r.score, r.percentage, r.total_correct, r.total_wrong,
              r.total_unanswered, a.started_at, a.submitted_at
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       JOIN users u ON a.user_id = u.id
       WHERE a.exam_id = ?
       ORDER BY r.percentage DESC`,
      [examId]
    );

    res.json({
      success: true,
      data: {
        exam: { id: exam.id, title: exam.title, totalMarks: exam.total_marks, passPercentage: exam.pass_percentage },
        stats: stats[0],
        distribution,
        cheatStats,
        cheatDetails,
        cheatByStudent,
        students,
      },
    });
  } catch (err) { next(err); }
}

/**
 * Get all results for the current student.
 */
async function getMyResults(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, a.exam_id, a.started_at, a.submitted_at, e.title AS exam_title, e.pass_percentage
       FROM results r
       JOIN attempts a ON r.attempt_id = a.id
       JOIN exams e ON a.exam_id = e.id
       WHERE a.user_id = ?
       ORDER BY a.submitted_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) { next(err); }
}

module.exports = { getResultByAttempt, getResultsByExam, getAnalytics, getMyResults };
