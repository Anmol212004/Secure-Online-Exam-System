/**
 * Exam Routes
 */

const { Router } = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const examController = require('../controllers/exam.controller');

const router = Router();

// All exam routes require authentication
router.use(authenticate);

// GET /api/exams
router.get('/', examController.getAll);

// GET /api/exams/:id
router.get('/:id', examController.getById);

// POST /api/exams (admin only)
router.post(
  '/',
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('duration_minutes').isInt({ min: 1 }).withMessage('Duration must be at least 1 minute'),
  ],
  validate,
  examController.create
);

// PUT /api/exams/:id (admin only)
router.put('/:id', authorize('admin'), examController.update);

// DELETE /api/exams/:id (admin only)
router.delete('/:id', authorize('admin'), examController.remove);

module.exports = router;
