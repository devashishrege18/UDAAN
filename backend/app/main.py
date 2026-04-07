"""
UDAAN — FastAPI Backend Entry Point
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import engine, Base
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


# ── Lifespan — create tables on startup ─────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Import all models so Base.metadata knows about them
    import app.models  # noqa
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="UDAAN API",
    description="Adaptive learning platform — Quiz Engine, Confidence Tracking, Mistake Classification, Recommendations, Explanations, Learner History, and Vector-based Learner Memory.",
    version="0.1.0",
    lifespan=lifespan,
)

# ── CORS — dynamic origins from env ─────────────────────────────────
_raw_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
origins = [o for o in _raw_origins if "*" not in o]
# Build regex for wildcard patterns (e.g. https://*.vercel.app)
_wildcard = [o for o in _raw_origins if "*" in o]
_origin_regex = "|".join(
    o.replace(".", r"\.").replace("*", ".*") for o in _wildcard
) if _wildcard else None

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=_origin_regex,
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
