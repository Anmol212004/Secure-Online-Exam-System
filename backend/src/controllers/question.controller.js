/**
 * Question Controller
 */

const questionService = require('../services/question.service');

async function getByExamId(req, res, next) {
  try {
    const includeAnswer = req.user.role === 'admin';
    const data = await questionService.getByExamId(req.params.examId, includeAnswer);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const data = await questionService.create(req.params.examId, req.body);
    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const data = await questionService.update(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const data = await questionService.remove(req.params.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

module.exports = { getByExamId, create, update, remove };
