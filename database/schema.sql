-- =====================================================
-- Secure Online Examination System — Database Schema
-- MySQL 8.x
-- =====================================================

CREATE DATABASE IF NOT EXISTS exam_system
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE exam_system;

-- -----------------------------------------------------
-- 1. Users (admin + student)
-- -----------------------------------------------------
CREATE TABLE users (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(120)    NOT NULL,
  email       VARCHAR(255)    NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role        ENUM('admin','student') NOT NULL DEFAULT 'student',
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 2. Exams
-- -----------------------------------------------------
CREATE TABLE exams (
  id                    INT AUTO_INCREMENT PRIMARY KEY,
  title                 VARCHAR(255)  NOT NULL,
  description           TEXT,
  duration_minutes      INT           NOT NULL DEFAULT 60,
  total_marks           DECIMAL(8,2)  NOT NULL DEFAULT 0,
  negative_marking_ratio DECIMAL(4,2) NOT NULL DEFAULT 0.25,
  pass_percentage       DECIMAL(5,2)  NOT NULL DEFAULT 40.00,
  is_active             BOOLEAN       NOT NULL DEFAULT FALSE,
  created_by            INT           NOT NULL,
  created_at            TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_exams_active (is_active),
  CONSTRAINT fk_exams_creator FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 3. Questions (MCQ with 4 options)
-- -----------------------------------------------------
CREATE TABLE questions (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  exam_id         INT           NOT NULL,
  question_text   TEXT          NOT NULL,
  option_a        VARCHAR(500)  NOT NULL,
  option_b        VARCHAR(500)  NOT NULL,
  option_c        VARCHAR(500)  NOT NULL,
  option_d        VARCHAR(500)  NOT NULL,
  correct_option  ENUM('A','B','C','D') NOT NULL,
  marks           DECIMAL(6,2)  NOT NULL DEFAULT 1.00,
  created_at      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_questions_exam (exam_id),
  CONSTRAINT fk_questions_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 4. Attempts (one per student per exam)
-- -----------------------------------------------------
CREATE TABLE attempts (
  id                      INT AUTO_INCREMENT PRIMARY KEY,
  user_id                 INT       NOT NULL,
  exam_id                 INT       NOT NULL,
  started_at              TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  submitted_at            TIMESTAMP NULL DEFAULT NULL,
  is_submitted            BOOLEAN   NOT NULL DEFAULT FALSE,
  time_remaining_seconds  INT       NULL DEFAULT NULL,

  UNIQUE INDEX idx_attempts_user_exam (user_id, exam_id),
  INDEX idx_attempts_exam (exam_id),
  CONSTRAINT fk_attempts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_attempts_exam FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 5. Answers (student responses)
-- -----------------------------------------------------
CREATE TABLE answers (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id      INT                          NOT NULL,
  question_id     INT                          NOT NULL,
  selected_option ENUM('A','B','C','D')        NULL DEFAULT NULL,
  updated_at      TIMESTAMP                    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  UNIQUE INDEX idx_answers_attempt_question (attempt_id, question_id),
  CONSTRAINT fk_answers_attempt  FOREIGN KEY (attempt_id)  REFERENCES attempts(id) ON DELETE CASCADE,
  CONSTRAINT fk_answers_question FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 6. Results
-- -----------------------------------------------------
CREATE TABLE results (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id       INT           NOT NULL,
  total_correct    INT           NOT NULL DEFAULT 0,
  total_wrong      INT           NOT NULL DEFAULT 0,
  total_unanswered INT           NOT NULL DEFAULT 0,
  total_marks      DECIMAL(8,2)  NOT NULL DEFAULT 0,
  score            DECIMAL(8,2)  NOT NULL DEFAULT 0,
  percentage       DECIMAL(5,2)  NOT NULL DEFAULT 0,
  evaluated_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  UNIQUE INDEX idx_results_attempt (attempt_id),
  CONSTRAINT fk_results_attempt FOREIGN KEY (attempt_id) REFERENCES attempts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- 7. Cheat Logs (anti-cheating events)
-- -----------------------------------------------------
CREATE TABLE cheat_logs (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  attempt_id  INT           NOT NULL,
  event_type  VARCHAR(50)   NOT NULL,
  details     TEXT          NULL,
  created_at  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_cheat_attempt (attempt_id),
  CONSTRAINT fk_cheat_attempt FOREIGN KEY (attempt_id) REFERENCES attempts(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Seed: Default admin account
-- Password: Admin@123 (bcrypt hash)
-- -----------------------------------------------------
INSERT INTO users (name, email, password_hash, role) VALUES
('System Admin', 'admin@exam.com', '$2a$12$/7P0GLSMLzk.LDaDrwi2JewKiPQPNeKsj7G5t3jrVbjdPJe5Psg0y', 'admin');
