"""
Learner Memory — request / response schemas for vector-based
learner memory storage and semantic retrieval.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum


# ── Enums ────────────────────────────────────────────────────────────
class MemoryType(str, Enum):
    mistake = "mistake"
    confidence = "confidence"
    weakness = "weakness"
    explanation = "explanation"


# ── Store requests ───────────────────────────────────────────────────
class StoreMistakeMemory(BaseModel):
    """Store a mistake classification into vector memory."""
    learner_id: str
    question_id: Optional[str] = None
    topic: str
    label: str = Field(
        ..., description="Classification label, e.g. conceptual_confusion"
    )
    confidence: str = Field(
        ..., description="Confidence level: high | medium | low"
    )
    response_time_seconds: float = 0.0
    explanation_snippet: str = Field(
        "", description="Short explanation that was shown to the learner"
    )


class StoreConfidenceMemory(BaseModel):
    """Store a confidence signal into vector memory."""
    learner_id: str
    topic: str
    confidence_level: str = Field(
        ..., description="Confidence level: high | medium | low"
    )
    was_correct: bool
    question_id: Optional[str] = None


class StoreWeaknessMemory(BaseModel):
    """Store a topic weakness signal into vector memory."""
    learner_id: str
    topic: str
    weakness_type: str = Field(
        ..., description="E.g. conceptual, recall, confidence"
    )
    severity: str = Field(
        "medium", description="low | medium | high"
    )
    evidence: str = Field(
        "", description="Why this was flagged as a weakness"
    )


class StoreExplanationMemory(BaseModel):
    """Store a generated explanation into vector memory."""
    learner_id: str
    topic: str
    label: str
    explanation_text: str
    tone: str = ""


# ── Query requests ───────────────────────────────────────────────────
class SemanticQuery(BaseModel):
    """Query learner memory semantically."""
    learner_id: str
    query_text: str = Field(
        ..., description="Natural-language query, e.g. 'trigonometry mistakes'"
    )
    memory_type: Optional[MemoryType] = Field(
        None, description="Filter to a specific memory type, or search all"
    )
    top_k: int = Field(
        5, ge=1, le=20, description="Number of results to return"
    )


# ── Responses ────────────────────────────────────────────────────────
class MemoryEntry(BaseModel):
    """A single memory entry retrieved from the vector store."""
    id: str
    memory_type: str
    content: str = Field(..., description="The embedded text content")
    metadata: dict = Field(
        default_factory=dict,
        description="Structured metadata (topic, label, confidence, etc.)"
    )
    distance: Optional[float] = Field(
        None, description="Cosine distance from query (lower = more similar)"
    )


class MemorySearchResult(BaseModel):
    """Response from a semantic memory search."""
    learner_id: str
    query: str
    total_results: int
    results: list[MemoryEntry]


class LearnerMemoryProfile(BaseModel):
    """Full memory profile for a learner across all collections."""
    learner_id: str
    total_memories: int
    mistake_count: int
    confidence_count: int
    weakness_count: int
    explanation_count: int
    recent_topics: list[str] = Field(
        default_factory=list, description="Topics from recent memories"
    )
    dominant_mistake_type: str = ""
    pattern_summary: str = Field(
        "", description="AI-generated summary of learner patterns"
    )


class StoreResponse(BaseModel):
    """Confirmation that a memory was stored."""
    id: str
    memory_type: str
    learner_id: str
    stored: bool = True
    message: str = "Memory stored successfully"
