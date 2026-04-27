package com.exam.evaluator.service;

import com.exam.evaluator.model.EvaluationRequest;
import com.exam.evaluator.model.EvaluationResult;
import com.exam.evaluator.model.QuestionAnswer;
import org.springframework.stereotype.Service;

/**
 * Core evaluation logic with configurable negative marking.
 *
 * Scoring rules:
 * - Correct answer: +marks
 * - Wrong answer:   -(marks * negativeMarkingRatio)
 * - Unanswered:      0
 */
@Service
public class EvaluationService {

    /**
     * Evaluate all answers and compute the final score.
     *
     * @param request contains questions with selected answers and negative marking ratio
     * @return evaluation result with score breakdown
     */
    public EvaluationResult evaluate(EvaluationRequest request) {
        int totalCorrect = 0;
        int totalWrong = 0;
        int totalUnanswered = 0;
        double totalMarks = 0.0;
        double score = 0.0;

        double negativeRatio = request.getNegativeMarkingRatio();

        for (QuestionAnswer qa : request.getQuestions()) {
            totalMarks += qa.getMarks();

            String selected = qa.getSelectedOption();
            String correct = qa.getCorrectOption();

            if (selected == null || selected.isBlank()) {
                // Unanswered — no penalty
                totalUnanswered++;
            } else if (selected.equalsIgnoreCase(correct)) {
                // Correct answer
                totalCorrect++;
                score += qa.getMarks();
            } else {
                // Wrong answer — apply negative marking
                totalWrong++;
                score -= qa.getMarks() * negativeRatio;
            }
        }

        // Ensure score doesn't go below zero
        score = Math.max(0, score);

        // Calculate percentage
        double percentage = totalMarks > 0
            ? Math.round((score / totalMarks) * 10000.0) / 100.0
            : 0.0;

        return new EvaluationResult(
            totalCorrect,
            totalWrong,
            totalUnanswered,
            totalMarks,
            Math.round(score * 100.0) / 100.0,
            percentage
        );
    }
}
