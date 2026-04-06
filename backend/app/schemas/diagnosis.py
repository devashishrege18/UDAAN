"""
Diagnosis — request / response schemas for the rule-based diagnosis engine.
"""
from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


# ── Enums ────────────────────────────────────────────────────────────
class ConfidenceLevel(str, Enum):
    high = "high"
    medium = "medium"
    low = "low"


class DiagnosisType(str, Enum):
    conceptual_misunderstanding = "conceptual_misunderstanding"
    careless_mistake = "careless_mistake"
    recall_gap = "recall_gap"
    low_confidence = "low_confidence"
    reinforcement_needed = "reinforcement_needed"
    mastered = "mastered"


class SpeedCategory(str, Enum):
    fast = "fast"       # < 10 seconds
    normal = "normal"   # 10–30 seconds
    slow = "slow"       # > 30 seconds


# ── Request ──────────────────────────────────────────────────────────
class DiagnosisRequest(BaseModel):
    """Single-answer diagnosis input from the frontend."""
    question_id: str
    learner_id: Optional[str] = "anonymous"
    is_correct: bool
    confidence: ConfidenceLevel
    response_time_seconds: float = Field(
        ..., ge=0, description="Time the learner took to answer, in seconds"
    )
    topic: Optional[str] = ""
    category: Optional[str] = ""


class BatchDiagnosisRequest(BaseModel):
    """Multi-answer batch diagnosis for a full quiz session."""
    learner_id: Optional[str] = "anonymous"
    answers: list[DiagnosisRequest]


# ── Natural-Language Explanation ─────────────────────────────────────
class NLExplanation(BaseModel):
    """Student-friendly natural language explanation of a diagnosis."""
    narrative: str                   # full paragraph — ready to display
    opening: str                     # opening sentence
    body: str                        # detailed reasoning
    speed_context: str               # speed-related note
    action_step: str                 # specific next action
    encouragement: str               # motivational closer
    tone: str                        # supportive-corrective | encouraging | patient | reassuring | motivating | celebratory


class SessionNarrative(BaseModel):
    """Session-level natural language summary."""
    narrative: str
    greeting: str
    performance_note: str
    pattern_insight: str
    next_step: str


# ── Response ─────────────────────────────────────────────────────────
class DiagnosisResult(BaseModel):
    """Diagnosis output for a single answer."""
    question_id: str
    diagnosis_type: DiagnosisType
    label: str
    icon: str
    severity: str                    # high | medium | low
    confidence_reading: str          # human-readable interpretation
    explanation: str                 # why this diagnosis was produced
    recommendation: str             # actionable next step
    speed_flag: SpeedCategory
    speed_note: str                  # speed interpretation
    confidence_score: float = Field(
        ..., ge=0, le=100,
        description="Confidence level as 0–100 for visual bars"
    )
    student_explanation: Optional[NLExplanation] = None  # natural language explanation


class BatchDiagnosisResult(BaseModel):
    """Full quiz session diagnosis summary."""
    learner_id: str
    total_questions: int
    correct: int
    incorrect: int
    accuracy_pct: float
    diagnoses: list[DiagnosisResult]
    summary: "SessionSummary"
    session_explanation: Optional[SessionNarrative] = None  # natural language session summary


class SessionSummary(BaseModel):
    """Aggregate insights from the batch diagnosis."""
    conceptual_count: int = 0
    careless_count: int = 0
    recall_count: int = 0
    low_confidence_count: int = 0
    reinforcement_count: int = 0
    mastered_count: int = 0
    primary_issue: str               # most common issue label
    mentor_tip: str                  # actionable advice
    avg_response_time: float
    speed_profile: str               # "You tend to rush" / "You take your time"
