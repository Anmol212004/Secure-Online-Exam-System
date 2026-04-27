/**
 * Evaluator Service — calls the Java Spring Boot evaluation microservice
 */

const axios = require('axios');

const EVALUATOR_URL = process.env.EVALUATOR_URL || 'http://localhost:8080';

/**
 * Send questions + answers to the Java evaluator and get the score.
 *
 * @param {Array<{ questionId: number, correctOption: string, selectedOption: string|null, marks: number }>} questions
 * @param {number} negativeMarkingRatio
 * @returns {Promise<{ totalCorrect, totalWrong, totalUnanswered, totalMarks, score, percentage }>}
 */
async function evaluate(questions, negativeMarkingRatio) {
  try {
    const response = await axios.post(`${EVALUATOR_URL}/evaluate`, {
      questions,
      negativeMarkingRatio,
    }, {
      timeout: 10000,
      headers: { 'Content-Type': 'application/json' },
    });
    return response.data;
  } catch (err) {
    console.error('Evaluator service error:', err.message);
    const error = new Error('Evaluation service unavailable');
    error.status = 503;
    throw error;
  }
}

module.exports = { evaluate };
