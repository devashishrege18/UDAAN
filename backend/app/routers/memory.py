"""
Learner Memory — API routes for vector-based learner memory.

Endpoints:
  POST /api/memory/store/mistake       → store a mistake classification
  POST /api/memory/store/confidence    → store a confidence signal
  POST /api/memory/store/weakness      → store a topic weakness
  POST /api/memory/store/explanation   → store a generated explanation
  POST /api/memory/search              → semantic search across memories
  GET  /api/memory/learner/{id}        → get learner memory profile
  GET  /api/memory/learner/{id}/similar/{topic} → find similar past mistakes
  GET  /api/memory/health              → vector store health check
"""
from fastapi import APIRouter

from app.schemas.memory import (
    StoreMistakeMemory,
    StoreConfidenceMemory,
    StoreWeaknessMemory,
    StoreExplanationMemory,
    SemanticQuery,
    MemorySearchResult,
    LearnerMemoryProfile,
    StoreResponse,
)
from app.services.learner_memory import LearnerMemoryService
from app.services.vector_store import VectorStore

router = APIRouter()


def _get_memory_service() -> LearnerMemoryService:
    return LearnerMemoryService()


# ── Store endpoints ──────────────────────────────────────────────────

@router.post("/store/mistake", response_model=StoreResponse, status_code=201)
async def store_mistake(payload: StoreMistakeMemory):
    """
    Store a mistake classification into vector memory.

    This creates a semantic embedding of the mistake event so it can be
    retrieved later when generating recommendations or identifying patterns.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "topic": "Trigonometry",
        "label": "conceptual_confusion",
        "confidence": "high",
        "response_time_seconds": 8.5,
        "explanation_snippet": "You were confident but the core idea needs revisiting."
    }
    ```
    """
    svc = _get_memory_service()
    return svc.store_mistake(payload)


@router.post("/store/confidence", response_model=StoreResponse, status_code=201)
async def store_confidence(payload: StoreConfidenceMemory):
    """
    Store a confidence signal into vector memory.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "topic": "Algebra",
        "confidence_level": "low",
        "was_correct": true
    }
    ```
    """
    svc = _get_memory_service()
    return svc.store_confidence(payload)


@router.post("/store/weakness", response_model=StoreResponse, status_code=201)
async def store_weakness(payload: StoreWeaknessMemory):
    """
    Store a topic weakness signal into vector memory.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "topic": "Quadratic Equations",
        "weakness_type": "conceptual",
        "severity": "high",
        "evidence": "3 consecutive conceptual confusion mistakes in this topic."
    }
    ```
    """
    svc = _get_memory_service()
    return svc.store_weakness(payload)


@router.post("/store/explanation", response_model=StoreResponse, status_code=201)
async def store_explanation(payload: StoreExplanationMemory):
    """
    Store a generated explanation into vector memory.

    Useful for avoiding repetitive explanations and tracking which
    feedback has already been given to a learner.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "topic": "Trigonometry",
        "label": "conceptual_confusion",
        "explanation_text": "You were confident but wrong — revisit the core concept.",
        "tone": "supportive"
    }
    ```
    """
    svc = _get_memory_service()
    return svc.store_explanation(payload)


# ── Query endpoints ──────────────────────────────────────────────────

@router.post("/search", response_model=MemorySearchResult)
async def search_memory(payload: SemanticQuery):
    """
    Semantic search across learner memories.

    Finds the most similar past experiences to a natural-language query.
    Use `memory_type` to filter to a specific collection, or leave it
    empty to search across all memory types.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "query_text": "trigonometry mistakes with high confidence",
        "memory_type": "mistake",
        "top_k": 5
    }
    ```
    """
    svc = _get_memory_service()
    return svc.search(payload)


@router.get("/learner/{learner_id}", response_model=LearnerMemoryProfile)
async def get_learner_profile(learner_id: str):
    """
    Get full memory profile for a learner across all collections.

    Returns counts, recent topics, dominant mistake type, and
    an auto-generated pattern summary.
    """
    svc = _get_memory_service()
    return svc.get_profile(learner_id)


@router.get("/learner/{learner_id}/similar/{topic}")
async def get_similar_mistakes(learner_id: str, topic: str, top_k: int = 5):
    """
    Find past mistakes semantically similar to a given topic.

    Used by the recommendation engine to consider previous learner patterns
    when generating new recommendations.
    """
    svc = _get_memory_service()
    results = svc.get_similar_mistakes(learner_id, topic, top_k)
    return {
        "learner_id": learner_id,
        "topic": topic,
        "similar_mistakes": [r.model_dump() for r in results],
    }


# ── Health ───────────────────────────────────────────────────────────

@router.get("/health")
async def memory_health():
    """Check vector store health and collection stats."""
    store = VectorStore.get_instance()
    return store.health()
