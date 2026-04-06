"""
Diagnosis — API routes for rule-based answer diagnosis.

POST /api/diagnosis/         → diagnose a single answer (includes student_explanation)
POST /api/diagnosis/batch    → diagnose a full quiz session (includes session_explanation)
POST /api/diagnosis/explain  → get only the natural-language explanation
GET  /api/diagnosis/health   → check engine status
"""
from fastapi import APIRouter

from app.schemas.diagnosis import (
    DiagnosisRequest,
    DiagnosisResult,
    BatchDiagnosisRequest,
    BatchDiagnosisResult,
    NLExplanation,
)
from app.services.diagnosis_engine import DiagnosisEngine
from app.services.explanation_nl import ExplanationGenerator

router = APIRouter()
engine = DiagnosisEngine()


@router.post("/", response_model=DiagnosisResult)
async def diagnose_single(payload: DiagnosisRequest):
    """
    Diagnose a single answer.

    Accepts the student's answer correctness, confidence level, and
    response time — returns an instant diagnosis with a label, severity,
    confidence interpretation, explanation, recommendation, speed note,
    **and a student-friendly natural-language explanation**.

    **Example request:**
    ```json
    {
        "question_id": "mat-1",
        "is_correct": false,
        "confidence": "high",
        "response_time_seconds": 8.5,
        "topic": "Trigonometric Identities",
        "category": "mathematics"
    }
    ```
    """
    return engine.diagnose_single(payload)


@router.post("/batch", response_model=BatchDiagnosisResult)
async def diagnose_batch(payload: BatchDiagnosisRequest):
    """
    Diagnose a full quiz session (batch of answers).

    Returns per-question diagnosis results (each with a student_explanation)
    plus an aggregate session summary with mistake type counts, primary issue,
    mentor tip, and a **session-level narrative explanation**.

    **Example request:**
    ```json
    {
        "learner_id": "student-42",
        "answers": [
            {"question_id": "q1", "is_correct": false, "confidence": "high", "response_time_seconds": 8.5},
            {"question_id": "q2", "is_correct": true,  "confidence": "low",  "response_time_seconds": 22.0},
            {"question_id": "q3", "is_correct": true,  "confidence": "high", "response_time_seconds": 12.3}
        ]
    }
    ```
    """
    return engine.diagnose_batch(payload)


@router.post("/explain", response_model=NLExplanation)
async def explain_diagnosis(payload: DiagnosisRequest):
    """
    Get **only** the natural-language explanation for a diagnosis.

    Same input as the full diagnosis endpoint, but returns just the
    student-friendly narrative — useful when the frontend only needs
    the human-readable explanation without the full diagnosis payload.

    The explanation is written in simple student language:
    - Opening: what happened in plain words
    - Body: why it happened
    - Speed context: what the response time reveals
    - Action step: exactly what to do next
    - Encouragement: motivational closer

    **Example request:**
    ```json
    {
        "question_id": "q1",
        "is_correct": false,
        "confidence": "high",
        "response_time_seconds": 8.5,
        "topic": "Trigonometry"
    }
    ```

    **Example response:**
    ```json
    {
        "narrative": "On the topic of Trigonometry: your instinct was strong...",
        "opening": "On the topic of Trigonometry: your instinct was strong...",
        "body": "When you feel sure about something but get it wrong...",
        "speed_context": "You answered pretty quickly — taking an extra 5 seconds...",
        "action_step": "Try explaining this concept out loud in your own words...",
        "encouragement": "Don't worry — every strong student has had to rebuild...",
        "tone": "supportive-corrective"
    }
    ```
    """
    # Run the diagnosis to get the type and speed
    result = engine.diagnose_single(payload)
    return result.student_explanation


@router.get("/health")
async def diagnosis_health():
    """Check that the diagnosis engine is available."""
    return {
        "status": "ok",
        "engine": "rule_based_v1",
        "modules": ["diagnosis", "explanation_nl"],
        "supported_confidence_levels": ["high", "medium", "low"],
        "supported_diagnosis_types": [
            "conceptual_misunderstanding",
            "careless_mistake",
            "recall_gap",
            "low_confidence",
            "reinforcement_needed",
            "mastered",
        ],
        "explanation_tones": [
            "supportive-corrective",
            "encouraging",
            "patient",
            "reassuring",
            "motivating",
            "celebratory",
        ],
    }
