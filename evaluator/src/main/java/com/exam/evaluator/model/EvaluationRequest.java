package com.exam.evaluator.model;

import java.util.List;

/**
 * Request payload for the /evaluate endpoint.
 */
public class EvaluationRequest {

    private List<QuestionAnswer> questions;
    private double negativeMarkingRatio;

    public EvaluationRequest() {}

    public List<QuestionAnswer> getQuestions() { return questions; }
    public void setQuestions(List<QuestionAnswer> questions) { this.questions = questions; }

    public double getNegativeMarkingRatio() { return negativeMarkingRatio; }
    public void setNegativeMarkingRatio(double negativeMarkingRatio) { this.negativeMarkingRatio = negativeMarkingRatio; }
}
