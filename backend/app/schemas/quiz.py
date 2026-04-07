"""
Quiz request / response schemas.
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


# ── Options ─────────────────────────────────────────────────────────
class OptionCreate(BaseModel):
    text: str
    is_correct: bool = False


class OptionOut(BaseModel):
    id: str
    text: str
    is_correct: bool

    class Config:
        from_attributes = True


# ── Questions ───────────────────────────────────────────────────────
class QuestionCreate(BaseModel):
    text: str
    question_type: str = "mcq"  # mcq | subjective
    correct_answer: Optional[str] = None  # for subjective questions
    explanation: str = ""
    order: int = 0
    options: list[OptionCreate] = []


class QuestionOut(BaseModel):
    id: str
    text: str
    question_type: str = "mcq"
    correct_answer: Optional[str] = None
    explanation: str
    order: int
    options: list[OptionOut] = []

    class Config:
        from_attributes = True


# ── Quiz ────────────────────────────────────────────────────────────
class QuizCreate(BaseModel):
    title: str
    subject: str
    topic: str
    difficulty: str = "medium"
    questions: list[QuestionCreate] = []


class QuizOut(BaseModel):
    id: str
    title: str
    subject: str
    topic: str
    difficulty: str
    created_at: datetime
    questions: list[QuestionOut] = []

    class Config:
        from_attributes = True


class QuizSummary(BaseModel):
    id: str
    title: str
    subject: str
    topic: str
    difficulty: str
    question_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


# ── Attempt ─────────────────────────────────────────────────────────
class AnswerSubmission(BaseModel):
    question_id: str
    selected_option_id: str
    confidence_level: int = 3  # 1-5


class QuizSubmission(BaseModel):
    learner_id: str
    answers: list[AnswerSubmission]


class AttemptResult(BaseModel):
    id: str
    quiz_id: str
    learner_id: str
    score: int
    total: int
    percentage: float
    started_at: datetime
    finished_at: Optional[datetime] = None
