# 🎓 Secure Online Examination and Result Processing System

A production-ready, microservices-based online examination platform with a React frontend, Node.js API backend, Java Spring Boot evaluation service, and MySQL database.

---

## 🏗️ Architecture

```
┌─────────────┐     REST     ┌─────────────────┐    HTTP    ┌──────────────────┐
│  React App  │ ──────────── │  Node.js API     │ ────────  │  Java Evaluator  │
│  (Vite)     │              │  (Express)       │           │  (Spring Boot)   │
│  Port 3000  │              │  Port 5000       │           │  Port 8080       │
└─────────────┘              └────────┬─────────┘           └──────────────────┘
                                      │
                                      │ mysql2
                                      ▼
                              ┌───────────────┐
                              │    MySQL 8     │
                              │   Port 3306   │
                              └───────────────┘
```

---

## 🚀 Quick Start with Docker

### Prerequisites
- Docker & Docker Compose installed

### Run everything
```bash
docker-compose up --build
```

### Access
| Service       | URL                        |
|---------------|----------------------------|
| Frontend      | http://localhost:3000       |
| Backend API   | http://localhost:5000/api   |
| Evaluator     | http://localhost:8080       |
| MySQL         | localhost:3306              |

### Default Admin Account
- **Email:** admin@exam.com
- **Password:** Admin@123

---

## 🔧 Local Development (Without Docker)

### 1. Database Setup
1. Install MySQL 8.x
2. Run the schema:
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend (Node.js)
```bash
cd backend
cp .env.example .env   # Update DB credentials
npm install
npm run dev
```
Server runs at http://localhost:5000

### 3. Evaluator (Java)
```bash
cd evaluator
./mvnw spring-boot:run   # or: mvn spring-boot:run
```
Service runs at http://localhost:8080

### 4. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
App runs at http://localhost:3000 (proxies API to :5000)

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint             | Auth     | Description          |
|--------|----------------------|----------|----------------------|
| POST   | /api/auth/register   | No       | Register student     |
| POST   | /api/auth/login      | No       | Login                |
| GET    | /api/auth/me         | Bearer   | Get current profile  |

### Exams
| Method | Endpoint             | Auth     | Role   | Description        |
|--------|----------------------|----------|--------|--------------------|
| GET    | /api/exams           | Bearer   | Any    | List exams         |
| GET    | /api/exams/:id       | Bearer   | Any    | Get exam by ID     |
| POST   | /api/exams           | Bearer   | Admin  | Create exam        |
| PUT    | /api/exams/:id       | Bearer   | Admin  | Update exam        |
| DELETE | /api/exams/:id       | Bearer   | Admin  | Delete exam        |

### Questions
| Method | Endpoint                      | Auth   | Role   | Description         |
|--------|-------------------------------|--------|--------|---------------------|
| GET    | /api/questions/exam/:examId   | Bearer | Any    | List questions      |
| POST   | /api/questions/exam/:examId   | Bearer | Admin  | Add question        |
| PUT    | /api/questions/:id            | Bearer | Admin  | Update question     |
| DELETE | /api/questions/:id            | Bearer | Admin  | Delete question     |

### Attempts
| Method | Endpoint                        | Auth   | Description           |
|--------|---------------------------------|--------|-----------------------|
| POST   | /api/attempts/start             | Bearer | Start exam attempt    |
| GET    | /api/attempts/:id               | Bearer | Get attempt + resume  |
| POST   | /api/attempts/:id/answer        | Bearer | Save answer           |
| POST   | /api/attempts/:id/submit        | Bearer | Submit attempt        |
| POST   | /api/attempts/:id/cheat-log     | Bearer | Log anti-cheat event  |

### Results
| Method | Endpoint                         | Auth   | Role    | Description           |
|--------|----------------------------------|--------|---------|-----------------------|
| GET    | /api/results/my                  | Bearer | Student | My results            |
| GET    | /api/results/attempt/:attemptId  | Bearer | Any     | Result for attempt    |
| GET    | /api/results/exam/:examId        | Bearer | Admin   | All results for exam  |
| GET    | /api/results/analytics/:examId   | Bearer | Admin   | Exam analytics        |

### Java Evaluator
| Method | Endpoint    | Description                     |
|--------|-------------|---------------------------------|
| POST   | /evaluate   | Evaluate answers, return score  |
| GET    | /health     | Health check                    |

---

## 🗄️ Database Schema

| Table       | Description                        |
|-------------|-------------------------------------|
| users       | Admin and student accounts          |
| exams       | Exam configurations                 |
| questions   | MCQ questions (4 options)           |
| attempts    | Student exam attempts               |
| answers     | Saved student responses             |
| results     | Evaluation results and scores       |
| cheat_logs  | Anti-cheating event log             |

---

## 🔐 Security Features

- **JWT Authentication** — Role-based access control (admin/student)
- **Password Hashing** — bcrypt with 12 salt rounds
- **Anti-Cheating:**
  - Tab switch detection with event logging
  - Copy/paste blocking
  - Right-click context menu disabled
  - Keyboard shortcut blocking (Ctrl+C/V/A, F12, DevTools)
- **Timer Integrity** — Server-side start time, client countdown synced
- **Auto-Submit** — Exam submits automatically when time expires
- **Answer Persistence** — Auto-save every 10 seconds; resume on reload

---

## 🧪 Evaluation Logic (Java)

- **Correct answer:** `+marks`
- **Wrong answer:** `-(marks × negativeMarkingRatio)`
- **Unanswered:** `0`
- Score clamped to minimum 0
- Configurable negative marking ratio per exam (default: 25%)

---

## 📁 Project Structure

```
├── docker-compose.yml
├── .env.example
├── database/
│   └── schema.sql
├── backend/                    # Node.js Express API
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── config/db.js
│       ├── middleware/(auth, validate).js
│       ├── routes/(auth, exam, question, attempt, result).routes.js
│       ├── controllers/...
│       ├── services/...
│       └── utils/(jwt, shuffle).js
├── evaluator/                  # Java Spring Boot
│   ├── Dockerfile
│   ├── pom.xml
│   └── src/main/java/com/exam/evaluator/
│       ├── EvaluatorApplication.java
│       ├── controller/EvaluationController.java
│       ├── service/EvaluationService.java
│       ├── model/(Request, Result, QuestionAnswer).java
│       └── config/CorsConfig.java
└── frontend/                   # React (Vite)
    ├── Dockerfile
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── index.css
        ├── api/axios.js
        ├── context/AuthContext.jsx
        ├── hooks/(useTimer, useAntiCheat).js
        ├── components/(Navbar, Timer, QuestionCard, QuestionNav, Charts, ProtectedRoute).jsx
        └── pages/
            ├── (Login, Register).jsx
            ├── admin/(Dashboard, ExamManager, QuestionManager, Analytics).jsx
            └── student/(Dashboard, ExamRoom, Result).jsx
```

---

## 📝 License

This project is for educational purposes.
