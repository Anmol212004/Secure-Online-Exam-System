# Walkthrough — Secure Online Examination System

## Summary

Built a complete production-ready microservices application with **53 files** across 4 services:

| Service | Tech | Port | Files |
|---------|------|------|-------|
| Frontend | React + Vite | 3000 | 16 |
| Backend API | Node.js + Express | 5000 | 20 |
| Evaluator | Java Spring Boot | 8080 | 9 |
| Database | MySQL 8 | 3306 | 1 |
| Infrastructure | Docker Compose | — | 4 |

---

## What Was Built

### 🗄️ Database (Phase 1)
- 7 normalized tables: users, exams, questions, attempts, answers, results, cheat_logs
- Foreign keys, indexes, and constraints
- Seed admin account: `admin@exam.com` / `Admin@123`

### ⚙️ Node.js Backend (Phases 2-3)
- Express server with JWT auth middleware and role-based authorization
- Full REST API: Auth, Exams CRUD, Questions CRUD, Attempts lifecycle, Results & Analytics
- bcrypt password hashing (12 rounds)
- Evaluator service client — calls Java microservice via HTTP
- Answer auto-save with server-side time validation
- Anti-cheat event logging

### ☕ Java Evaluator (Phase 4)
- Spring Boot 3.3 + Java 17
- POST `/evaluate` endpoint with configurable negative marking
- Clean layered architecture (Controller → Service → Models)
- CORS configured for cross-service communication

### 🎨 React Frontend (Phases 5-7)
- **Design:** Premium dark theme with glassmorphism, gradient accents, Inter font
- **Auth:** Login/Register with JWT persistence and auto-redirect
- **Admin:**
  - Dashboard with stats cards
  - Exam CRUD with modal forms
  - Question manager with inline answer highlighting
  - Analytics page with bar charts, score distribution, cheat event summary, ranked student results
- **Student:**
  - Dashboard with exam cards and results table
  - Full exam room with question navigation sidebar, countdown timer, answer auto-save
  - Result page with conic-gradient score circle and breakdown
- **Anti-Cheat:** Tab switch detection, copy/paste blocking, right-click disabled, keyboard shortcuts blocked, all events logged to backend
- **Timer:** Server-synced countdown, auto-submit on expiry, resume on reload

### 🐳 Docker (Phase 8)
- Multi-service `docker-compose.yml` (MySQL, Node, Java, Nginx)
- Separate Dockerfiles for each service (multi-stage builds for Java and React)
- Comprehensive README with API documentation

---

## Verification

| Check | Result |
|-------|--------|
| `npm install` (backend) | ✅ 110 packages, 0 vulnerabilities |
| `npm install` (frontend) | ✅ 93 packages |
| `vite build` (frontend) | ✅ Built in 1.52s, 0 errors |
| All files created | ✅ 53 files across 4 service directories |

---

## How to Run

### Docker (recommended)
```bash
docker-compose up --build
```

### Local Development
1. **MySQL:** Create database and run `database/schema.sql`
2. **Backend:** `cd backend && cp .env.example .env && npm install && npm run dev`
3. **Evaluator:** `cd evaluator && mvn spring-boot:run`
4. **Frontend:** `cd frontend && npm install && npm run dev`

### Default Credentials
- **Admin:** admin@exam.com / Admin@123
- **Students:** Register through the UI
