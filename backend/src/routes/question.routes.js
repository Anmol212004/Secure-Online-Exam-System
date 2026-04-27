/**
 * Question Routes
 * Mounted at /api/questions but also handles /api/exams/:examId/questions
 */

const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const questionController = require('../controllers/question.controller');

const router = Router();

router.use(authenticate);

// GET /api/questions/exam/:examId — list questions for an exam
router.get('/exam/:examId', questionController.getByExamId);

// POST /api/questions/exam/:examId — add question (admin only)
router.post(
  '/exam/:examId',
  authorize('admin'),
  [
    body('question_text').trim().notEmpty().withMessage('Question text is required'),
    body('option_a').trim().notEmpty().withMessage('Option A is required'),
    body('option_b').trim().notEmpty().withMessage('Option B is required'),
    body('option_c').trim().notEmpty().withMessage('Option C is required'),
    body('option_d').trim().notEmpty().withMessage('Option D is required'),
    body('correct_option').isIn(['A', 'B', 'C', 'D']).withMessage('Correct option must be A, B, C, or D'),
  ],
  validate,
  questionController.create
);

// PUT /api/questions/:id — update question (admin only)
router.put('/:id', authorize('admin'), questionController.update);

// DELETE /api/questions/:id — delete question (admin only)
router.delete('/:id', authorize('admin'), questionController.remove);

module.exports = router;
