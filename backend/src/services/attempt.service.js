/**
 * Attempt Service — start exam, save answers, submit, get results
 */

const pool = require('../config/db');
const { shuffle } = require('../utils/shuffle');
const evaluatorService = require('./evaluator.service');

/**
 * Start an exam attempt. Creates an attempt record and returns shuffled questions.
 */
async function startAttempt(userId, examId) {
  // Check if exam exists and is active
  const [exams] = await pool.query('SELECT * FROM exams WHERE id = ? AND is_active = TRUE', [examId]);
  if (exams.length === 0) {
    const err = new Error('Exam not found or not active');
    err.status = 404;
    throw err;
  }

  // Check for existing attempt
  const [existing] = await pool.query(
    'SELECT * FROM attempts WHERE user_id = ? AND exam_id = ?',
    [userId, examId]
  );

  if (existing.length > 0) {
    const attempt = existing[0];
    // If already submitted, can't re-attempt
    if (attempt.is_submitted) {
      const err = new Error('You have already completed this exam');
      err.status = 409;
      throw err;
    }
    // Otherwise, resume — return existing attempt with questions
    return buildAttemptResponse(attempt, exams[0]);
  }

  // Create new attempt
  const [result] = await pool.query(
    'INSERT INTO attempts (user_id, exam_id, time_remaining_seconds) VALUES (?, ?, ?)',
    [userId, examId, exams[0].duration_minutes * 60]
  );

  const [attempts] = await pool.query('SELECT * FROM attempts WHERE id = ?', [result.insertId]);
  return buildAttemptResponse(attempts[0], exams[0]);
}

/**
 * Build attempt response with shuffled questions and saved answers.
 */
async function buildAttemptResponse(attempt, exam) {
  // Get questions (without correct answer)
  const [questions] = await pool.query(
    'SELECT id, question_text, option_a, option_b, option_c, option_d, marks FROM questions WHERE exam_id = ?',
    [attempt.exam_id]
  );

  // Get saved answers
  const [savedAnswers] = await pool.query(
    'SELECT question_id, selected_option FROM answers WHERE attempt_id = ?',
    [attempt.id]
  );

  const answersMap = {};
  savedAnswers.forEach(a => { answersMap[a.question_id] = a.selected_option; });

  // Calculate time remaining based on server time
  const elapsedSeconds = Math.floor((Date.now() - new Date(attempt.started_at).getTime()) / 1000);
  const totalSeconds = exam.duration_minutes * 60;
  const timeRemaining = Math.max(0, totalSeconds - elapsedSeconds);

  return {
    attemptId: attempt.id,
    examId: attempt.exam_id,
    examTitle: exam.title,
    duration_minutes: exam.duration_minutes,
    totalMarks: exam.total_marks,
    startedAt: attempt.started_at,
    timeRemaining,
    isSubmitted: attempt.is_submitted,
    questions: shuffle(questions),
    savedAnswers: answersMap,
  };
}

/**
 * Save or update an answer (auto-save support).
 */
async function saveAnswer(attemptId, userId, questionId, selectedOption) {
  // Verify attempt belongs to user and is not submitted
  const [attempts] = await pool.query(
    'SELECT * FROM attempts WHERE id = ? AND user_id = ?',
    [attemptId, userId]
  );

  if (attempts.length === 0) {
    const err = new Error('Attempt not found');
    err.status = 404;
    throw err;
  }
  if (attempts[0].is_submitted) {
    const err = new Error('Exam already submitted');
    err.status = 409;
    throw err;
  }

  // Check time — auto-reject if time is up
  const [exams] = await pool.query('SELECT duration_minutes FROM exams WHERE id = ?', [attempts[0].exam_id]);
  const elapsed = Math.floor((Date.now() - new Date(attempts[0].started_at).getTime()) / 1000);
  if (elapsed > exams[0].duration_minutes * 60 + 30) { // 30s grace period
    const err = new Error('Time is up');
    err.status = 410;
    throw err;
  }

  // Upsert answer
  await pool.query(
    `INSERT INTO answers (attempt_id, question_id, selected_option)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE selected_option = VALUES(selected_option)`,
    [attemptId, questionId, selectedOption]
  );

  return { message: 'Answer saved' };
}

/**
 * Submit an attempt — sends to Java evaluator and stores result.
 */
async function submitAttempt(attemptId, userId) {
  // Verify attempt
  const [attempts] = await pool.query(
    'SELECT a.*, e.negative_marking_ratio FROM attempts a JOIN exams e ON a.exam_id = e.id WHERE a.id = ? AND a.user_id = ?',
    [attemptId, userId]
  );

  if (attempts.length === 0) {
    const err = new Error('Attempt not found');
    err.status = 404;
    throw err;
  }

  const attempt = attempts[0];

  if (attempt.is_submitted) {
    // Return existing result
    const [results] = await pool.query('SELECT * FROM results WHERE attempt_id = ?', [attemptId]);
    return results[0];
  }

  // Get all questions with correct answers
  const [questions] = await pool.query(
    'SELECT id, correct_option, marks FROM questions WHERE exam_id = ?',
    [attempt.exam_id]
  );

  // Get student's answers
  const [answers] = await pool.query(
    'SELECT question_id, selected_option FROM answers WHERE attempt_id = ?',
    [attemptId]
  );

  const answersMap = {};
  answers.forEach(a => { answersMap[a.question_id] = a.selected_option; });

  // Build evaluation payload
  const evalPayload = questions.map(q => ({
    questionId: q.id,
    correctOption: q.correct_option,
    selectedOption: answersMap[q.id] || null,
    marks: parseFloat(q.marks),
  }));

  // Call Java evaluator
  const evalResult = await evaluatorService.evaluate(evalPayload, parseFloat(attempt.negative_marking_ratio));

  // Mark attempt as submitted
  await pool.query(
    'UPDATE attempts SET is_submitted = TRUE, submitted_at = NOW() WHERE id = ?',
    [attemptId]
  );

  // Store result
  await pool.query(
    `INSERT INTO results (attempt_id, total_correct, total_wrong, total_unanswered, total_marks, score, percentage)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [attemptId, evalResult.totalCorrect, evalResult.totalWrong, evalResult.totalUnanswered, evalResult.totalMarks, evalResult.score, evalResult.percentage]
  );

  const [results] = await pool.query('SELECT * FROM results WHERE attempt_id = ?', [attemptId]);
  return results[0];
}

/**
 * Get attempt details (for resume).
 */
async function getAttempt(attemptId, userId) {
  const [attempts] = await pool.query(
    'SELECT a.*, e.title, e.duration_minutes, e.total_marks FROM attempts a JOIN exams e ON a.exam_id = e.id WHERE a.id = ? AND a.user_id = ?',
    [attemptId, userId]
  );
  if (attempts.length === 0) {
    const err = new Error('Attempt not found');
    err.status = 404;
    throw err;
  }
  const attempt = attempts[0];
  const exam = { duration_minutes: attempt.duration_minutes, total_marks: attempt.total_marks, title: attempt.title };
  return buildAttemptResponse(attempt, exam);
}

/**
 * Log an anti-cheat event.
 */
async function logCheatEvent(attemptId, userId, eventType, details) {
  // Verify attempt belongs to user
  const [attempts] = await pool.query(
    'SELECT id FROM attempts WHERE id = ? AND user_id = ?',
    [attemptId, userId]
  );
  if (attempts.length === 0) return;

  await pool.query(
    'INSERT INTO cheat_logs (attempt_id, event_type, details) VALUES (?, ?, ?)',
    [attemptId, eventType, details || null]
  );
}

module.exports = { startAttempt, saveAnswer, submitAttempt, getAttempt, logCheatEvent };
