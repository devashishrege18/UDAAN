"""
Mistake Classification — lightweight request / response schemas.

Accepts correctness, confidence, and response time; returns a single
classification label based on UDAAN's 5-rule engine.
"""
from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


# ── Enums ────────────────────────────────────────────────────────────
class ConfidenceLevel(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"


class MistakeLabel(str, Enum):
    conceptual_confusion = "conceptual_confusion"
    low_confidence_gap = "low_confidence_gap"
    reinforcement_needed = "reinforcement_needed"
    careless_mistake = "careless_mistake"
    recall_issue = "recall_issue"
    no_issue = "no_issue"


# ── Request ──────────────────────────────────────────────────────────
class ClassificationRequest(BaseModel):
    """Input signals for the mistake classifier."""
    is_correct: bool = Field(
        ..., description="Whether the learner answered correctly"
    )
    confidence: ConfidenceLevel = Field(
        ..., description="Learner's self-reported confidence (high | medium | low)"
    )
    response_time_seconds: float = Field(
        ..., ge=0, description="Time taken to answer, in seconds"
    )
    question_id: Optional[str] = Field(
        None, description="Optional question identifier for tracking"
    )
    topic: Optional[str] = Field(
        None, description="Optional topic/subject for context"
    )
    question_type: Optional[str] = Field(
        "mcq", description="Question type: mcq | subjective"
    )
    student_answer: Optional[str] = Field(
        None, description="Student's text answer (for subjective questions)"
    )



# ── Response ─────────────────────────────────────────────────────────
class ClassificationResult(BaseModel):
    """Output of the lightweight mistake classifier."""
    label: MistakeLabel = Field(
        ..., description="Primary classification label"
    )
    display_label: str = Field(
        ..., description="Human-readable label for UI display"
    )
    rule_matched: str = Field(
        ..., description="Plain-English description of the rule that fired"
    )
    severity: str = Field(
        ..., description="Severity level: critical | warning | info | ok"
    )
    icon: str = Field(
        ..., description="Emoji icon for UI display"
    )
    suggestion: str = Field(
        ..., description="Short actionable suggestion for the learner"
    )
    # Echo back inputs for convenience
    is_correct: bool
    confidence: ConfidenceLevel
    response_time_seconds: float
    speed_category: str = Field(
        ..., description="Derived speed bucket: fast | normal | slow"
    )
    question_id: Optional[str] = None
    topic: Optional[str] = None
    question_type: Optional[str] = "mcq"
    reasoning_quality: Optional[str] = Field(
        None, description="Reasoning quality for subjective answers: strong | partial | weak | off_topic"
    )


# ── Batch ────────────────────────────────────────────────────────────
class BatchClassificationRequest(BaseModel):
    """Classify multiple answers at once."""
    learner_id: Optional[str] = "anonymous"
    answers: list[ClassificationRequest]


class BatchClassificationResult(BaseModel):
    """Batch classification output with summary stats."""
    learner_id: str
    total: int
    results: list[ClassificationResult]
    breakdown: dict[str, int] = Field(
        ..., description="Count per classification label"
    )
    primary_issue: str = Field(
        ..., description="Most frequent non-ok issue label"
    )
