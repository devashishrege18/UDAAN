"""
Confidence Input — API routes for recording and analyzing confidence levels.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.confidence import ConfidenceCreate, ConfidenceOut, ConfidenceSummary
from app.services.confidence_analyzer import ConfidenceAnalyzerService

router = APIRouter()


@router.post("/", response_model=ConfidenceOut, status_code=201)
async def record_confidence(payload: ConfidenceCreate, db: Session = Depends(get_db)):
    """Record a learner's confidence level for a question."""
    service = ConfidenceAnalyzerService(db)
    return service.record(payload)


@router.get("/learner/{learner_id}", response_model=list[ConfidenceOut])
async def get_learner_confidence(learner_id: str, db: Session = Depends(get_db)):
    """Get all confidence entries for a learner."""
    service = ConfidenceAnalyzerService(db)
    return service.get_by_learner(learner_id)


@router.get("/learner/{learner_id}/summary", response_model=ConfidenceSummary)
async def get_confidence_summary(learner_id: str, db: Session = Depends(get_db)):
    """Get aggregated confidence analytics for a learner."""
    service = ConfidenceAnalyzerService(db)
    return service.get_summary(learner_id)
