package com.exam.evaluator.model;

/**
 * Response payload from the /evaluate endpoint.
 */
public class EvaluationResult {

    private int totalCorrect;
    private int totalWrong;
    private int totalUnanswered;
    private double totalMarks;
    private double score;
    private double percentage;

    public EvaluationResult() {}

    public EvaluationResult(int totalCorrect, int totalWrong, int totalUnanswered,
                            double totalMarks, double score, double percentage) {
        this.totalCorrect = totalCorrect;
        this.totalWrong = totalWrong;
        this.totalUnanswered = totalUnanswered;
        this.totalMarks = totalMarks;
        this.score = score;
        this.percentage = percentage;
    }

    public int getTotalCorrect() { return totalCorrect; }
    public void setTotalCorrect(int totalCorrect) { this.totalCorrect = totalCorrect; }

    public int getTotalWrong() { return totalWrong; }
    public void setTotalWrong(int totalWrong) { this.totalWrong = totalWrong; }

    public int getTotalUnanswered() { return totalUnanswered; }
    public void setTotalUnanswered(int totalUnanswered) { this.totalUnanswered = totalUnanswered; }

    public double getTotalMarks() { return totalMarks; }
    public void setTotalMarks(double totalMarks) { this.totalMarks = totalMarks; }

    public double getScore() { return score; }
    public void setScore(double score) { this.score = score; }

    public double getPercentage() { return percentage; }
    public void setPercentage(double percentage) { this.percentage = percentage; }
}
