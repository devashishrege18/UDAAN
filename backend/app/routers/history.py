"""
Learner History — API routes for tracking performance over time.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from datetime import datetime

from app.database import get_db
from app.services.learner_history import LearnerHistoryService


class HistoryEntry(BaseModel):
    quiz_id: str
    quiz_title: str
    subject: str
    topic: str
    score: int
    total: int
    percentage: float
    date: datetime


class PerformanceOverview(BaseModel):
    learner_id: str
    total_quizzes: int
    total_questions: int
    overall_accuracy: float
    current_streak: int
    best_streak: int
    total_xp: int
    strongest_topic: str
    weakest_topic: str
    recent_trend: str  # improving | declining | stable
    history: list[HistoryEntry] = []


router = APIRouter()


@router.get("/learner/{learner_id}", response_model=PerformanceOverview)
async def get_history(learner_id: str, db: Session = Depends(get_db)):
    """Get complete performance overview and quiz history for a learner."""
    service = LearnerHistoryService(db)
    return service.get_overview(learner_id)


@router.get("/learner/{learner_id}/recent", response_model=list[HistoryEntry])
async def get_recent_history(learner_id: str, limit: int = 10, db: Session = Depends(get_db)):
    """Get the most recent quiz attempts for a learner."""
    service = LearnerHistoryService(db)
    return service.get_recent(learner_id, limit=limit)


@router.get("/learner/{learner_id}/topic/{topic}")
async def get_topic_performance(learner_id: str, topic: str, db: Session = Depends(get_db)):
    """Get performance breakdown for a specific topic."""
    service = LearnerHistoryService(db)
    return service.get_topic_stats(learner_id, topic)


@router.get("/learner/{learner_id}/streak")
async def get_streak(learner_id: str, db: Session = Depends(get_db)):
    """Get current and best streak info."""
    service = LearnerHistoryService(db)
    return service.get_streak(learner_id)
