package com.exam.evaluator.model;

/**
 * Represents a single question with the student's selected answer.
 */
public class QuestionAnswer {

    private int questionId;
    private String correctOption;
    private String selectedOption;
    private double marks;

    public QuestionAnswer() {}

    public QuestionAnswer(int questionId, String correctOption, String selectedOption, double marks) {
        this.questionId = questionId;
        this.correctOption = correctOption;
        this.selectedOption = selectedOption;
        this.marks = marks;
    }

    public int getQuestionId() { return questionId; }
    public void setQuestionId(int questionId) { this.questionId = questionId; }

    public String getCorrectOption() { return correctOption; }
    public void setCorrectOption(String correctOption) { this.correctOption = correctOption; }

    public String getSelectedOption() { return selectedOption; }
    public void setSelectedOption(String selectedOption) { this.selectedOption = selectedOption; }

    public double getMarks() { return marks; }
    public void setMarks(double marks) { this.marks = marks; }
}
