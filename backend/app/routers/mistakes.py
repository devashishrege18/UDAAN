"""
Mistake Classifier — API routes for recording, analyzing, classifying,
and explaining mistakes.

Endpoints:
  POST /api/mistakes/                       → record a mistake (DB)
  GET  /api/mistakes/learner/{id}           → get learner's mistakes
  GET  /api/mistakes/learner/{id}/analysis  → mistake breakdown
  POST /api/mistakes/classify               → lightweight single-answer classification
  POST /api/mistakes/classify/batch         → classify a full quiz session
  GET  /api/mistakes/classify/health        → engine health check
  POST /api/mistakes/explain                → LLM-powered explanation of a label
  POST /api/mistakes/explain/batch          → explain multiple labels
  GET  /api/mistakes/explain/health         → explanation engine health
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.mistake import MistakeCreate, MistakeOut, MistakeAnalysis
from app.schemas.classification import (
    ClassificationRequest,
    ClassificationResult,
    BatchClassificationRequest,
    BatchClassificationResult,
)
from app.schemas.llm_explanation import (
    ExplainRequest,
    ExplainResponse,
    BatchExplainRequest,
    BatchExplainResponse,
)
from app.services.mistake_classifier import MistakeClassifierService
from app.services.classification_engine import MistakeClassificationEngine
from app.services.llm_explanation import LLMExplanationService

router = APIRouter()
engine = MistakeClassificationEngine()
explainer = LLMExplanationService()


# ── DB-backed CRUD routes ───────────────────────────────────────────

@router.post("/", response_model=MistakeOut, status_code=201)
async def record_mistake(payload: MistakeCreate, db: Session = Depends(get_db)):
    """Record and classify a learner's mistake."""
    service = MistakeClassifierService(db)
    return service.record(payload)


@router.get("/learner/{learner_id}", response_model=list[MistakeOut])
async def get_learner_mistakes(learner_id: str, limit: int = 50, db: Session = Depends(get_db)):
    """Get recent mistakes for a learner."""
    service = MistakeClassifierService(db)
    return service.get_by_learner(learner_id, limit=limit)


@router.get("/learner/{learner_id}/analysis", response_model=MistakeAnalysis)
async def get_mistake_analysis(learner_id: str, db: Session = Depends(get_db)):
    """Get mistake type breakdown and weak topics for a learner."""
    service = MistakeClassifierService(db)
    return service.analyze(learner_id)


# ── Lightweight Classification Engine ────────────────────────────────

@router.post("/classify", response_model=ClassificationResult)
async def classify_mistake(payload: ClassificationRequest):
    """
    Classify a single answer using the lightweight rule-based engine.

    **Rules:**
    | Condition                   | Classification         |
    |-----------------------------|------------------------|
    | wrong + high confidence     | conceptual_confusion   |
    | wrong + low confidence      | low_confidence_gap     |
    | correct + low confidence    | reinforcement_needed   |
    | wrong + fast response (<10s)| careless_mistake       |
    | wrong + slow response (>30s)| recall_issue           |

    **Example request:**
    ```json
    {
        "is_correct": false,
        "confidence": "high",
        "response_time_seconds": 8.5,
        "question_id": "q1",
        "topic": "Trigonometry"
    }
    ```
    """
    return engine.classify(payload)


@router.post("/classify/batch", response_model=BatchClassificationResult)
async def classify_batch(payload: BatchClassificationRequest):
    """
    Classify a batch of answers and get a breakdown summary.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "answers": [
            {"is_correct": false, "confidence": "high", "response_time_seconds": 8.5},
            {"is_correct": true,  "confidence": "low",  "response_time_seconds": 22.0},
            {"is_correct": false, "confidence": "low",  "response_time_seconds": 35.0}
        ]
    }
    ```
    """
    return engine.classify_batch(payload)


@router.get("/classify/health")
async def classification_health():
    """Check that the classification engine is available."""
    return {
        "status": "ok",
        "engine": "lightweight_rule_based_v1",
        "rules": [
            "wrong + high confidence → conceptual_confusion",
            "wrong + low confidence → low_confidence_gap",
            "correct + low confidence → reinforcement_needed",
            "wrong + fast response → careless_mistake",
            "wrong + slow response → recall_issue",
        ],
        "speed_thresholds": {
            "fast_under_seconds": 10.0,
            "slow_over_seconds": 30.0,
        },
    }


# ── LLM Explanation Engine ───────────────────────────────────────────

@router.post("/explain", response_model=ExplainResponse)
async def explain_mistake(payload: ExplainRequest):
    """
    Generate a student-friendly explanation for a mistake classification label.

    Uses LLM (OpenAI GPT-4o-mini) when an API key is configured;
    gracefully falls back to curated templates otherwise.

    **Supported labels:** `conceptual_confusion`, `careless_mistake`,
    `recall_issue`, `low_confidence_gap`, `reinforcement_needed`, `no_issue`

    **Example request:**
    ```json
    {
        "label": "conceptual_confusion",
        "topic": "Trigonometry",
        "learner_name": "Aarav"
    }
    ```
    """
    return await explainer.explain(payload)


@router.post("/explain/batch", response_model=BatchExplainResponse)
async def explain_batch(payload: BatchExplainRequest):
    """
    Generate explanations for multiple labels at once.

    **Example request:**
    ```json
    {
        "labels": [
            {"label": "conceptual_confusion", "topic": "Algebra"},
            {"label": "careless_mistake"},
            {"label": "recall_issue", "learner_name": "Priya"}
        ]
    }
    ```
    """
    return await explainer.explain_batch(payload)


@router.get("/explain/health")
async def explanation_health():
    """Check the LLM explanation engine status."""
    from app.config import settings
    has_key = bool(settings.OPENAI_API_KEY)
    return {
        "status": "ok",
        "engine": "llm_explanation_v1",
        "llm_available": has_key,
        "fallback": "template",
        "supported_labels": [
            "conceptual_confusion",
            "careless_mistake",
            "recall_issue",
            "low_confidence_gap",
            "reinforcement_needed",
            "no_issue",
        ],
        "note": "LLM mode active" if has_key else "No OPENAI_API_KEY set — using template fallback",
    }
