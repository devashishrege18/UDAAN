# 🚀 UDAAN — Adaptive Learning Platform

An intelligent learning platform that adapts to each student's strengths, weaknesses, and confidence levels. Built for hackathons — designed to scale.

## Architecture

```
UDAAN/
├── frontend/          → Next.js + React (App Router)
├── backend/           → FastAPI (Python)
└── README.md
```

## 🎯 Core Modules

| Module | Description |
|--------|-------------|
| **Quiz Engine** | Generate, serve, and grade adaptive quizzes |
| **Confidence Input** | Capture per-question confidence (1-5) and detect overconfidence |
| **Mistake Classifier** | Categorize errors: conceptual, careless, knowledge gap, misread |
| **Recommendation Engine** | Suggest topics and resources based on mistake patterns |
| **Explanation Generator** | Step-by-step explanations for wrong answers |
| **Learner History** | Track performance, streaks, trends, and topic mastery |

## ⚡ Quick Start

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

API docs available at: `http://localhost:8000/docs`

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

App available at: `http://localhost:3000`

## 📡 API Endpoints

| Prefix | Module |
|--------|--------|
| `/api/quiz` | Quiz CRUD, submission, grading |
| `/api/confidence` | Confidence recording & analytics |
| `/api/mistakes` | Mistake logging & classification |
| `/api/recommendations` | Personalized recommendations |
| `/api/explanations` | Step-by-step explanation generation |
| `/api/history` | Performance tracking & streaks |

## 🛠 Tech Stack

- **Frontend**: Next.js 15, React 19, CSS Custom Properties
- **Backend**: FastAPI, SQLAlchemy, Pydantic v2
- **Database**: SQLite (dev) → PostgreSQL (prod)
- **AI-Ready**: Placeholder hooks for LLM integration (OpenAI, Gemini, etc.)

## 📁 Key Design Decisions

1. **Router → Service → Model** pattern in the backend keeps HTTP concerns separate from business logic
2. **Feature-scoped components** in frontend (`components/quiz/`, `components/history/`, etc.) for easy navigation
3. **Pydantic schemas** for both request validation and response serialization
4. **CSS design tokens** via custom properties — no framework lock-in
