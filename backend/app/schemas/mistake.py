"""
Mistake classification request / response schemas.
"""
from pydantic import BaseModel
from datetime import datetime
from typing import Optional


class MistakeCreate(BaseModel):
    learner_id: str
    question_id: str
    selected_option_id: str
    mistake_type: str  # conceptual | careless | knowledge_gap | misread
    topic: str = ""
    notes: str = ""


class MistakeOut(BaseModel):
    id: str
    learner_id: str
    question_id: str
    selected_option_id: str
    mistake_type: str
    topic: str
    notes: str
    created_at: datetime

    class Config:
        from_attributes = True


class MistakeAnalysis(BaseModel):
    """Breakdown of mistake types for a learner."""
    learner_id: str
    total_mistakes: int
    conceptual: int
    careless: int
    knowledge_gap: int
    misread: int
    most_common_type: str
    weak_topics: list[str] = []
