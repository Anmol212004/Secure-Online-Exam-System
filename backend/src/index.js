/**
 * Express Server — Entry Point
 * Secure Online Examination System
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes     = require('./routes/auth.routes');
const examRoutes     = require('./routes/exam.routes');
const questionRoutes = require('./routes/question.routes');
const attemptRoutes  = require('./routes/attempt.routes');
const resultRoutes   = require('./routes/result.routes');

const app = express();

// ── Middleware ────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// ── Health check ─────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Routes ───────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/exams',     examRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/attempts',  attemptRoutes);
app.use('/api/results',   resultRoutes);

// ── Global error handler ─────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ── Start server ─────────────────────────────────────
const PORT = process.env.NODE_PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on port ${PORT}`);
});
