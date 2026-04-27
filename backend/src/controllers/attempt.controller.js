/**
 * Attempt Controller
 */

const attemptService = require('../services/attempt.service');

async function start(req, res, next) {
  try {
    const data = await attemptService.startAttempt(req.user.id, req.body.examId);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function getAttempt(req, res, next) {
  try {
    const data = await attemptService.getAttempt(parseInt(req.params.id), req.user.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function saveAnswer(req, res, next) {
  try {
    const data = await attemptService.saveAnswer(
      parseInt(req.params.id),
      req.user.id,
      req.body.questionId,
      req.body.selectedOption
    );
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function submit(req, res, next) {
  try {
    const data = await attemptService.submitAttempt(parseInt(req.params.id), req.user.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function logCheat(req, res, next) {
  try {
    await attemptService.logCheatEvent(
      parseInt(req.params.id),
      req.user.id,
      req.body.eventType,
      req.body.details
    );
    res.json({ success: true });
  } catch (err) { next(err); }
}

module.exports = { start, getAttempt, saveAnswer, submit, logCheat };
