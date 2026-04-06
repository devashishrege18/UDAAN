"""
Confidence input request / response schemas.
"""
from pydantic import BaseModel, Field
from datetime import datetime


class ConfidenceCreate(BaseModel):
    learner_id: str
    question_id: str
    confidence_level: int = Field(..., ge=1, le=5)
    was_correct: int = Field(0, ge=0, le=1)


class ConfidenceOut(BaseModel):
    id: str
    learner_id: str
    question_id: str
    confidence_level: int
    was_correct: int
    created_at: datetime

    class Config:
        from_attributes = True


class ConfidenceSummary(BaseModel):
    """Aggregated confidence stats for a learner."""
    learner_id: str
    total_entries: int
    avg_confidence: float
    accuracy_when_confident: float  # % correct when confidence >= 4
    accuracy_when_unsure: float      # % correct when confidence <= 2
    overconfidence_rate: float       # % of wrong answers with high confidence
