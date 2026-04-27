/**
 * Exam Controller
 */

const examService = require('../services/exam.service');

async function getAll(req, res, next) {
  try {
    const data = await examService.getAll(req.user.role);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function getById(req, res, next) {
  try {
    const data = await examService.getById(req.params.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function create(req, res, next) {
  try {
    const data = await examService.create(req.body, req.user.id);
    res.status(201).json({ success: true, data });
  } catch (err) { next(err); }
}

async function update(req, res, next) {
  try {
    const data = await examService.update(req.params.id, req.body);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

async function remove(req, res, next) {
  try {
    const data = await examService.remove(req.params.id);
    res.json({ success: true, data });
  } catch (err) { next(err); }
}

module.exports = { getAll, getById, create, update, remove };
