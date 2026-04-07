# 🚀 UDAAN — Adaptive Learning Companion

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-udaan--companion.vercel.app-blue?style=for-the-badge)](https://udaan-companion.vercel.app)
[![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-black?style=for-the-badge&logo=vercel)](https://udaan-companion.vercel.app)

> **Understanding mistakes, guiding progress — your path to mastery.**

UDAAN is an intelligent, full-stack adaptive learning platform that diagnoses *why* a student gets a question wrong — not just *that* they did. By combining **confidence tracking**, **response-time analysis**, and **rule-based mistake classification**, UDAAN provides real-time, personalized feedback that helps learners understand their own learning patterns and improve faster.

---

## 🌐 Live Demo

| Service  | URL |
|----------|-----|
| **Frontend** | [udaan-companion.vercel.app](https://udaan-companion.vercel.app) |
| **Backend API** | Deployed on [Render](https://render.com) |
| **API Docs** | `<backend-url>/docs` (Swagger UI) |

---

## ✨ What Has Been Built

### 🧠 Backend — FastAPI (Python)

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Quiz Engine** | CRUD for quizzes & questions, quiz submission with auto-grading |
| 2 | **Confidence Input Module** | Records per-question confidence levels (1–5) and links them to correctness |
| 3 | **Mistake Classification Engine** | Stateless, rule-based engine using a 5-rule priority matrix (confidence × speed × correctness) to classify mistakes as: `conceptual_confusion`, `careless_mistake`, `recall_issue`, `low_confidence_gap`, `reinforcement_needed`, or `no_issue` |
| 4 | **Diagnosis Engine** | Advanced diagnosis combining correctness × confidence × response speed to produce a full diagnosis matrix with severity levels, confidence readings, speed flags, and natural-language explanations |
| 5 | **Natural Language Explanation Generator** | Generates student-friendly, paragraph-length explanations for each diagnosis type — including section-by-section breakdowns (what happened, why it matters, what to do, encouragement) |
| 6 | **LLM Explanation Service** | OpenAI GPT-4o-mini integration for AI-generated personalized explanations, with graceful fallback to curated templates when the API key is absent |
| 7 | **Recommendation Engine** | Suggests topics and study resources based on mistake patterns and learner history |
| 8 | **Learner History & Streaks** | Tracks performance trends, streaks, XP, and topic mastery over time |
| 9 | **Learner Memory (Vector Store)** | ChromaDB-powered semantic memory system that stores mistakes, confidence signals, weaknesses, and explanations as vector embeddings for similarity-based retrieval |
| 10 | **Subjective Answer Support** | Handles short-answer questions with reasoning quality classification (`strong`, `partial`, `weak`, `off_topic`) |
| 11 | **Batch Classification & Diagnosis** | Session-level batch endpoints that process entire quiz sessions and produce aggregate summaries with primary-issue detection and mentor tips |
| 12 | **Database Seeding** | Comprehensive `seed.py` script that populates quizzes, questions, options, and learner data for Mathematics, Science, and English |
| 13 | **CORS Configuration** | Dynamic wildcard CORS support for Vercel preview deployments |
| 14 | **Auto-Seed on Startup** | `AUTO_SEED=true` environment variable enables automatic database seeding on deploy |

### 🎨 Frontend — Next.js 16 + React 19

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Animated Landing Page** | Premium hero section with animated bird (SVG), floating particles, gradient orbs, scroll-reveal animations, letter-pop logo effect, and shimmer lines |
| 2 | **5-Step Quiz Flow** | Redesigned flow: **Goal → Answer → Confidence → Evaluation + Diagnosis → Results** — confidence is captured *before* answer evaluation for genuine self-assessment |
| 3 | **Learning Goal Selector** | Subject-based goal selection (Mathematics, Science, English) with gradient cards and smooth transitions |
| 4 | **Confidence Input (Pre-Evaluation)** | Three-tier confidence selector (High 😎 / Medium 🤔 / Low 😟) presented *before* revealing the answer |
| 5 | **Real-Time Diagnosis Cards** | After evaluating each answer, displays a rich diagnosis card with: icon, label, tag, confidence bar, confidence reading, and actionable explanation |
| 6 | **MCQ + Subjective Questions** | Supports both multiple-choice (with A/B/C/D option grid) and short-answer questions with textarea input and reasoning quality badges |
| 7 | **Review Page** | Post-quiz review with mistake cards, step-by-step explanations, expandable panels, and recommendation lists |
| 8 | **History Page** | Visual performance timeline, streak cards, and performance charts |
| 9 | **Premium Design System** | CSS custom properties (design tokens) for colors, spacing, typography, radii, and shadows — glassmorphism, dark-mode-ready palette, Google Fonts (Inter + Space Grotesk) |
| 10 | **Micro-Animations** | Hover lifts, glow effects, slide-up reveals, float animations, orbiting gradient blobs, shimmer lines, and cubic-bezier transitions throughout |
| 11 | **Responsive Navbar** | Mobile-friendly hamburger menu with brand logo, gradient active states, and smooth toggling |
| 12 | **Backend Fallback** | Graceful degradation — if the backend is unreachable, the quiz uses a built-in offline mock data bank (37KB of questions) |
| 13 | **API Integration** | Full `api.js` module with functions for quiz, mistakes, confidence, memory, history, recommendations, and explanations |
| 14 | **Custom Hooks** | `useApi` (data fetching with loading/error) and `useScrollReveal` (IntersectionObserver-based reveal animations) |

### 🚢 Deployment & DevOps

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Vercel Deployment** | Frontend deployed on Vercel with `vercel.json` config (security headers, build settings) |
| 2 | **Render Deployment** | Backend deployed on Render with `render.yaml` blueprint (auto-build, env vars, Python 3.11) |
| 3 | **GitHub Repository** | Full version-controlled codebase on GitHub |
| 4 | **Environment Configuration** | `.env.example` with all configurable variables (DB URL, CORS, API keys, auto-seed) |

---

## 🏗️ Architecture

```
UDAAN/
├── frontend/                          → Next.js 16 (App Router)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.js                → Animated landing page
│   │   │   ├── layout.js              → Root layout with fonts
│   │   │   ├── quiz/page.js           → 5-step quiz flow
│   │   │   ├── review/                → Post-quiz review
│   │   │   └── history/               → Performance dashboard
│   │   ├── components/
│   │   │   ├── quiz/                  → QuizCard, OptionList, ConfidenceSlider, QuizTimer
│   │   │   ├── review/                → MistakeCard, ExplanationPanel, RecommendationList
│   │   │   ├── history/               → HistoryTimeline, PerformanceChart, StreakCard
│   │   │   ├── layout/                → Navbar, Footer, Sidebar, PageWrapper
│   │   │   └── ui/                    → Button, Card, Badge, Input, Modal, AnimatedBird, FloatingParticles
│   │   ├── hooks/                     → useApi, useScrollReveal
│   │   ├── lib/                       → api.js, constants.js, utils.js, mockData.js
│   │   └── styles/                    → globals.css (design tokens + animations)
│   └── vercel.json
│
├── backend/                           → FastAPI (Python)
│   ├── app/
│   │   ├── main.py                    → App entry, CORS, router registration
│   │   ├── config.py                  → Pydantic settings from env
│   │   ├── database.py                → SQLAlchemy engine + session
│   │   ├── models/                    → SQLAlchemy ORM models
│   │   │   ├── quiz.py                → Quiz, Question, Option
│   │   │   ├── confidence.py          → ConfidenceEntry
│   │   │   ├── mistake.py             → Mistake
│   │   │   ├── learner.py             → Learner
│   │   │   └── recommendation.py      → Recommendation
│   │   ├── schemas/                   → Pydantic v2 request/response schemas
│   │   │   ├── quiz.py                → QuizCreate, QuizResponse, SubmissionPayload
│   │   │   ├── classification.py      → ClassificationRequest/Result + Batch
│   │   │   ├── diagnosis.py           → DiagnosisRequest/Result + Session + NL
│   │   │   ├── llm_explanation.py     → ExplainRequest/Response + Batch
│   │   │   ├── memory.py              → Store/Query/Profile schemas
│   │   │   ├── confidence.py          → ConfidenceRecord
│   │   │   ├── mistake.py             → MistakeRecord
│   │   │   └── recommendation.py      → RecommendationResponse
│   │   ├── routers/                   → FastAPI route handlers
│   │   │   ├── quiz.py, confidence.py, mistakes.py
│   │   │   ├── recommendations.py, explanations.py
│   │   │   ├── history.py, diagnosis.py, memory.py
│   │   ├── services/                  → Business logic layer
│   │   │   ├── quiz_engine.py         → Quiz generation & grading
│   │   │   ├── classification_engine.py → 5-rule mistake classifier
│   │   │   ├── diagnosis_engine.py    → Full diagnosis matrix engine
│   │   │   ├── explanation_generator.py → Step-by-step explanations
│   │   │   ├── explanation_nl.py      → Natural language explanation gen
│   │   │   ├── llm_explanation.py     → OpenAI-powered explanations
│   │   │   ├── confidence_analyzer.py → Confidence pattern analysis
│   │   │   ├── mistake_classifier.py  → Mistake categorization
│   │   │   ├── recommendation_engine.py → Personalized study suggestions
│   │   │   ├── learner_history.py     → Performance & streak tracking
│   │   │   ├── learner_memory.py      → ChromaDB semantic memory
│   │   │   └── vector_store.py        → ChromaDB singleton wrapper
│   │   └── utils/
│   ├── seed.py                        → Database seeder
│   ├── start.py                       → Production entry point
│   ├── requirements.txt
│   └── runtime.txt                    → Python 3.11
│
├── render.yaml                        → Render deployment blueprint
├── .gitignore
└── README.md
```

---

## 🎯 Core Modules

### Mistake Classification Matrix

The classification engine uses a **5-rule priority system** (confidence-based rules take priority over speed-based rules):

```
┌───┬──────────────────────────────┬──────────────────────────┐
│ # │ Condition                    │ Label                    │
├───┼──────────────────────────────┼──────────────────────────┤
│ 1 │ Wrong + High Confidence      │ conceptual_confusion     │
│ 2 │ Wrong + Low Confidence       │ low_confidence_gap       │
│ 3 │ Correct + Low Confidence     │ reinforcement_needed     │
│ 4 │ Wrong + Fast Response (<10s) │ careless_mistake         │
│ 5 │ Wrong + Slow Response (>30s) │ recall_issue             │
│ — │ Default                      │ no_issue (mastered)      │
└───┴──────────────────────────────┴──────────────────────────┘
```

### Diagnosis Matrix

```
┌──────────┬──────────────────┬────────────────────┬──────────────────┐
│          │ High Confidence  │ Medium Confidence  │ Low Confidence   │
├──────────┼──────────────────┼────────────────────┼──────────────────┤
│ Wrong    │ 🔴 Conceptual    │ 🟡 Careless        │ 🔵 Recall Gap    │
│ Correct  │ ✅ Mastered      │ 🟢 Reinforcement   │ 🟣 Low Confidence│
└──────────┴──────────────────┴────────────────────┴──────────────────┘
```

### 5-Step Quiz Flow

```
┌──────────┐    ┌──────────┐    ┌────────────┐    ┌───────────────────┐    ┌──────────┐
│ 1. Goal  │───▶│ 2. Answer│───▶│3. Confidence│───▶│4. Eval + Diagnosis│───▶│5. Results│
│ Selection│    │          │    │ (Pre-eval)  │    │   (Post-eval)     │    │          │
└──────────┘    └──────────┘    └────────────┘    └───────────────────┘    └──────────┘
```

---

## 📡 API Endpoints

| Prefix | Module | Key Endpoints |
|--------|--------|---------------|
| `/api/quiz` | Quiz Engine | `GET /`, `GET /{id}`, `POST /`, `POST /{id}/submit` |
| `/api/confidence` | Confidence Input | `POST /record`, `GET /analytics/{learner_id}` |
| `/api/mistakes` | Mistake Classifier | `POST /classify`, `POST /classify/batch`, `POST /record`, `POST /explain` |
| `/api/recommendations` | Recommendations | `GET /{learner_id}` |
| `/api/explanations` | Explanations | `POST /generate` |
| `/api/history` | Learner History | `GET /{learner_id}`, `GET /{learner_id}/streaks` |
| `/api/diagnosis` | Diagnosis Engine | `POST /single`, `POST /batch` |
| `/api/memory` | Learner Memory | `POST /store/*`, `POST /search`, `GET /profile/{id}` |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 16, React 19, CSS Custom Properties |
| **Backend** | FastAPI, SQLAlchemy 2.0, Pydantic v2 |
| **Database** | SQLite (dev) → PostgreSQL (prod-ready) |
| **Vector Store** | ChromaDB (embedded, cosine similarity, all-MiniLM-L6-v2) |
| **AI/LLM** | OpenAI GPT-4o-mini (optional, with template fallback) |
| **Fonts** | Google Fonts — Inter (body) + Space Grotesk (headings) |
| **Frontend Hosting** | Vercel |
| **Backend Hosting** | Render |

---

## ⚡ Quick Start

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env        # configure DATABASE_URL, CORS_ORIGINS, etc.
uvicorn app.main:app --reload --port 8000
```

Seed the database (optional):
```bash
python seed.py
```

API docs available at: `http://localhost:8000/docs`

### Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

App available at: `http://localhost:3000`

---

## 📁 Key Design Decisions

1. **Router → Service → Model** pattern in the backend keeps HTTP concerns separate from business logic
2. **Confidence BEFORE Evaluation** — confidence is captured as a genuine pre-assessment, not a post-hoc reflection
3. **Rule-based + AI hybrid** — classification uses fast, deterministic rules; explanations optionally use LLM for personalization
4. **Feature-scoped components** in frontend (`components/quiz/`, `components/history/`, etc.) for easy navigation
5. **Pydantic schemas** for both request validation and response serialization
6. **CSS design tokens** via custom properties — no framework lock-in
7. **Graceful degradation** — frontend works offline with mock data when backend is unreachable
8. **Vector memory** — ChromaDB stores learner patterns as embeddings for semantic similarity retrieval

---

## 📊 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `sqlite:///./udaan.db` | Database connection string |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins (supports wildcards) |
| `SECRET_KEY` | `change-me-in-production` | App secret key |
| `AUTO_SEED` | `false` | Auto-seed database on startup |
| `OPENAI_API_KEY` | *(empty)* | OpenAI API key for LLM explanations (optional) |
| `DEBUG` | `true` | Debug mode toggle |

---

## 👥 Team

Built for hackathons — designed to scale.

---

*Made with ❤️ by the UDAAN team*
