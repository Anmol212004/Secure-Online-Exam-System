/**
 * Result Routes
 */

const { Router } = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const resultController = require('../controllers/result.controller');

const router = Router();

router.use(authenticate);

// GET /api/results/my — student's own results
router.get('/my', resultController.getMyResults);

// GET /api/results/attempt/:attemptId — result for a specific attempt
router.get('/attempt/:attemptId', resultController.getResultByAttempt);

// GET /api/results/exam/:examId — all results for an exam (admin only)
router.get('/exam/:examId', authorize('admin'), resultController.getResultsByExam);

// GET /api/results/analytics/:examId — analytics for an exam (admin only)
router.get('/analytics/:examId', authorize('admin'), resultController.getAnalytics);

module.exports = router;
