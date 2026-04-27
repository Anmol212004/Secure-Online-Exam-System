/**
 * Attempt Routes
 */

const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const attemptController = require('../controllers/attempt.controller');

const router = Router();

router.use(authenticate);

// POST /api/attempts/start — start exam
router.post(
  '/start',
  [body('examId').isInt().withMessage('Exam ID is required')],
  validate,
  attemptController.start
);

// GET /api/attempts/:id — get attempt with questions
router.get('/:id', attemptController.getAttempt);

// POST /api/attempts/:id/answer — save answer (auto-save)
router.post(
  '/:id/answer',
  [
    body('questionId').isInt().withMessage('Question ID required'),
    body('selectedOption').isIn(['A', 'B', 'C', 'D']).withMessage('Option must be A, B, C, or D'),
  ],
  validate,
  attemptController.saveAnswer
);

// POST /api/attempts/:id/submit — submit attempt
router.post('/:id/submit', attemptController.submit);

// POST /api/attempts/:id/cheat-log — log anti-cheat event
router.post(
  '/:id/cheat-log',
  [body('eventType').trim().notEmpty().withMessage('Event type required')],
  validate,
  attemptController.logCheat
);

module.exports = router;
