"""
Quiz Engine — API routes for creating, fetching, and grading quizzes.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.quiz import (
    QuizCreate, QuizOut, QuizSummary,
    QuizSubmission, AttemptResult,
)
from app.services.quiz_engine import QuizEngineService

router = APIRouter()


@router.post("/", response_model=QuizOut, status_code=201)
async def create_quiz(payload: QuizCreate, db: Session = Depends(get_db)):
    """Create a new quiz with questions and options."""
    service = QuizEngineService(db)
    return service.create_quiz(payload)


@router.get("/", response_model=list[QuizSummary])
async def list_quizzes(
    subject: str = None,
    topic: str = None,
    difficulty: str = None,
    db: Session = Depends(get_db),
):
    """List quizzes with optional filters."""
    service = QuizEngineService(db)
    return service.list_quizzes(subject=subject, topic=topic, difficulty=difficulty)


@router.get("/{quiz_id}", response_model=QuizOut)
async def get_quiz(quiz_id: str, db: Session = Depends(get_db)):
    """Get a single quiz with all questions and options."""
    service = QuizEngineService(db)
    quiz = service.get_quiz(quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz


@router.post("/{quiz_id}/submit", response_model=AttemptResult)
async def submit_quiz(quiz_id: str, submission: QuizSubmission, db: Session = Depends(get_db)):
    """Submit answers for a quiz and get graded results."""
    service = QuizEngineService(db)
    result = service.grade_quiz(quiz_id, submission)
    if not result:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return result


@router.get("/{quiz_id}/generate", response_model=QuizOut)
async def generate_quiz(
    quiz_id: str = None,
    topic: str = "general",
    count: int = 5,
    difficulty: str = "medium",
    db: Session = Depends(get_db),
):
    """Auto-generate a quiz for a given topic (placeholder for AI generation)."""
    service = QuizEngineService(db)
    return service.generate_quiz(topic=topic, count=count, difficulty=difficulty)
