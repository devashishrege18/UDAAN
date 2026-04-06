"""
UDAAN — FastAPI Backend Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import (
    quiz,
    confidence,
    mistakes,
    recommendations,
    explanations,
    history,
    diagnosis,
    memory,
)

app = FastAPI(
    title="UDAAN API",
    description="Adaptive learning platform — Quiz Engine, Confidence Tracking, Mistake Classification, Recommendations, Explanations, Learner History, and Vector-based Learner Memory.",
    version="0.1.0",
)

# ── CORS ────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ─────────────────────────────────────────────────────────
app.include_router(quiz.router, prefix="/api/quiz", tags=["Quiz Engine"])
app.include_router(confidence.router, prefix="/api/confidence", tags=["Confidence Input"])
app.include_router(mistakes.router, prefix="/api/mistakes", tags=["Mistake Classifier"])
app.include_router(recommendations.router, prefix="/api/recommendations", tags=["Recommendation Engine"])
app.include_router(explanations.router, prefix="/api/explanations", tags=["Explanation Generator"])
app.include_router(history.router, prefix="/api/history", tags=["Learner History"])
app.include_router(diagnosis.router, prefix="/api/diagnosis", tags=["Diagnosis Engine"])
app.include_router(memory.router, prefix="/api/memory", tags=["Learner Memory"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "app": "UDAAN", "version": "0.1.0"}
