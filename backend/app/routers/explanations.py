"""
Explanation Generator — API routes for generating step-by-step explanations.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.services.explanation_generator import ExplanationGeneratorService


class ExplanationRequest(BaseModel):
    question_id: str
    learner_id: str = ""


class ExplanationResponse(BaseModel):
    question_id: str
    correct_option: str
    explanation: str
    steps: list[str] = []
    tip: str = ""


router = APIRouter()


@router.post("/generate", response_model=ExplanationResponse)
async def generate_explanation(payload: ExplanationRequest, db: Session = Depends(get_db)):
    """Generate a step-by-step explanation for a question."""
    service = ExplanationGeneratorService(db)
    return service.generate(payload.question_id, payload.learner_id)


@router.get("/question/{question_id}", response_model=ExplanationResponse)
async def get_explanation(question_id: str, db: Session = Depends(get_db)):
    """Get the cached/stored explanation for a question."""
    service = ExplanationGeneratorService(db)
    return service.get_or_generate(question_id)
