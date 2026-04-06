"""
Recommendation request / response schemas.
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class RecommendationCreate(BaseModel):
    learner_id: str
    topic: str
    resource_type: str = "quiz"  # quiz | video | article | practice
    resource_url: str = ""
    priority: float = Field(0.5, ge=0.0, le=1.0)
    reason: str = ""


class RecommendationOut(BaseModel):
    id: str
    learner_id: str
    topic: str
    resource_type: str
    resource_url: str
    priority: float
    reason: str
    is_completed: str
    created_at: datetime

    class Config:
        from_attributes = True


class RecommendationBundle(BaseModel):
    """A set of recommendations returned to the frontend."""
    learner_id: str
    recommendations: list[RecommendationOut] = []
    generated_at: datetime
