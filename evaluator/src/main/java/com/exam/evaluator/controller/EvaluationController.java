package com.exam.evaluator.controller;

import com.exam.evaluator.model.EvaluationRequest;
import com.exam.evaluator.model.EvaluationResult;
import com.exam.evaluator.service.EvaluationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST controller for exam answer evaluation.
 */
@RestController
public class EvaluationController {

    private final EvaluationService evaluationService;

    public EvaluationController(EvaluationService evaluationService) {
        this.evaluationService = evaluationService;
    }

    /**
     * POST /evaluate
     * Evaluates exam answers and returns the score breakdown.
     */
    @PostMapping("/evaluate")
    public ResponseEntity<EvaluationResult> evaluate(@RequestBody EvaluationRequest request) {
        EvaluationResult result = evaluationService.evaluate(request);
        return ResponseEntity.ok(result);
    }

    /**
     * GET /health
     * Health check endpoint.
     */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("Evaluator service is running");
    }
}
