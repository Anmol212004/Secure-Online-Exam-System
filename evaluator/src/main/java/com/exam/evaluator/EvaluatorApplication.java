package com.exam.evaluator;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Exam Evaluator Microservice
 * Evaluates student answers and calculates scores with configurable negative marking.
 */
@SpringBootApplication
public class EvaluatorApplication {
    public static void main(String[] args) {
        SpringApplication.run(EvaluatorApplication.class, args);
    }
}
