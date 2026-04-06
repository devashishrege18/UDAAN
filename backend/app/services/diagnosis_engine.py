"""
Diagnosis Engine Service — rule-based diagnosis logic for the UDAAN MVP.

Combines answer correctness × confidence level × response speed to produce
an instant, actionable diagnosis. No database required — pure stateless logic.

Diagnosis Matrix:
┌──────────┬──────────────┬────────────────┬──────────────┐
│          │ High Conf    │ Medium Conf    │ Low Conf     │
├──────────┼──────────────┼────────────────┼──────────────┤
│ Wrong    │ Conceptual   │ Careless       │ Recall Gap   │
│ Correct  │ Mastered     │ Reinforcement  │ Low Conf     │
└──────────┴──────────────┴────────────────┴──────────────┘

Speed modifiers adjust severity and add contextual notes.
"""
from __future__ import annotations

from app.schemas.diagnosis import (
    DiagnosisRequest,
    DiagnosisResult,
    BatchDiagnosisRequest,
    BatchDiagnosisResult,
    SessionSummary,
    DiagnosisType,
    ConfidenceLevel,
    SpeedCategory,
    NLExplanation,
    SessionNarrative,
)
from app.services.explanation_nl import ExplanationGenerator


# ── Speed thresholds (seconds) ───────────────────────────────────────
FAST_THRESHOLD = 10.0
SLOW_THRESHOLD = 30.0


def _categorize_speed(seconds: float) -> SpeedCategory:
    if seconds < FAST_THRESHOLD:
        return SpeedCategory.fast
    elif seconds > SLOW_THRESHOLD:
        return SpeedCategory.slow
    return SpeedCategory.normal


def _speed_note(speed: SpeedCategory, is_correct: bool) -> str:
    if speed == SpeedCategory.fast and not is_correct:
        return "You answered very quickly — slow down and read the question fully before selecting."
    if speed == SpeedCategory.fast and is_correct:
        return "Quick and correct — great reflexes on this one."
    if speed == SpeedCategory.slow and not is_correct:
        return "You spent a lot of time but still got it wrong — the concept itself may need revisiting."
    if speed == SpeedCategory.slow and is_correct:
        return "You got it right, but it took a while — more practice will improve your speed."
    return "Your pace was reasonable for this question."


# ── Core Diagnosis Rules ─────────────────────────────────────────────

_DIAGNOSIS_TABLE: dict[tuple[bool, ConfidenceLevel], dict] = {
    # ─── WRONG answers ───
    (False, ConfidenceLevel.high): {
        "type": DiagnosisType.conceptual_misunderstanding,
        "label": "Conceptual Misunderstanding",
        "icon": "🔴",
        "severity": "high",
        "confidence_reading": (
            "You felt confident, but the answer was incorrect — "
            "this signals a fundamental gap in your understanding of this concept."
        ),
        "explanation": (
            "When confidence is high but the answer is wrong, it typically means "
            "you have internalized an incorrect mental model. The underlying concept "
            "needs to be revisited and rebuilt from scratch, not just practiced more."
        ),
        "recommendation": (
            "Go back to the theory: re-read the core definition, watch an explainer "
            "video, and then attempt similar problems from the basics."
        ),
        "confidence_score": 90.0,
    },
    (False, ConfidenceLevel.medium): {
        "type": DiagnosisType.careless_mistake,
        "label": "Careless Mistake",
        "icon": "🟡",
        "severity": "medium",
        "confidence_reading": (
            "You had some idea but weren't fully certain — "
            "and the answer slipped through the cracks."
        ),
        "explanation": (
            "Partial confidence with a wrong answer usually means you understand "
            "the topic at a surface level but missed a key detail — an edge case, "
            "a sign error, or a misread option."
        ),
        "recommendation": (
            "Slow down at the final step: re-read the question, double-check your "
            "arithmetic, and eliminate options before confirming."
        ),
        "confidence_score": 55.0,
    },
    (False, ConfidenceLevel.low): {
        "type": DiagnosisType.recall_gap,
        "label": "Recall Gap",
        "icon": "🔵",
        "severity": "medium",
        "confidence_reading": (
            "You weren't confident, and the incorrect answer confirms "
            "this topic hasn't been fully learned yet."
        ),
        "explanation": (
            "Low confidence paired with a wrong answer means this topic is in its "
            "early learning stage. The information hasn't moved from short-term to "
            "long-term memory."
        ),
        "recommendation": (
            "Use spaced repetition — revisit this concept tomorrow, then in 3 days, "
            "then in a week. Flashcards and active recall work best here."
        ),
        "confidence_score": 20.0,
    },

    # ─── CORRECT answers ───
    (True, ConfidenceLevel.low): {
        "type": DiagnosisType.low_confidence,
        "label": "Low Confidence",
        "icon": "🟣",
        "severity": "low",
        "confidence_reading": (
            "You got it right, but you didn't believe you would — "
            "your knowledge is ahead of your self-trust."
        ),
        "explanation": (
            "This is a confidence gap, not a knowledge gap. You knew the answer "
            "but doubted yourself, which can lead to second-guessing under exam "
            "pressure."
        ),
        "recommendation": (
            "Practice under timed conditions to build self-trust. Track your "
            "accuracy over time to see objective proof that you know this."
        ),
        "confidence_score": 25.0,
    },
    (True, ConfidenceLevel.medium): {
        "type": DiagnosisType.reinforcement_needed,
        "label": "Reinforcement Needed",
        "icon": "🟢",
        "severity": "low",
        "confidence_reading": (
            "You were moderately sure and got it right — "
            "you're on the right track with this concept."
        ),
        "explanation": (
            "You understand this topic but haven't fully cemented it yet. "
            "A few more deliberate practice sessions will move this from "
            "'I think so' to 'I know so.'"
        ),
        "recommendation": (
            "Do 3–5 more problems on this exact topic to solidify. "
            "Try teaching it to someone else — that's the ultimate test."
        ),
        "confidence_score": 65.0,
    },
    (True, ConfidenceLevel.high): {
        "type": DiagnosisType.mastered,
        "label": "Mastered",
        "icon": "✅",
        "severity": "none",
        "confidence_reading": (
            "High confidence + correct answer — "
            "you truly understand this concept."
        ),
        "explanation": (
            "This is the goal state. You knew the answer and you knew that you "
            "knew it. This concept is solid in your mental framework."
        ),
        "recommendation": (
            "Move on to harder variants or adjacent topics. "
            "You can also help peers with this concept to deepen retention."
        ),
        "confidence_score": 95.0,
    },
}


# ── Speed severity modifier ──────────────────────────────────────────
def _adjust_severity(base_severity: str, speed: SpeedCategory, is_correct: bool) -> str:
    """Escalate severity if wrong + fast (rushing)."""
    if not is_correct and speed == SpeedCategory.fast and base_severity == "medium":
        return "high"
    return base_severity


# ═══════════════════════════════════════════════════════════════════════
#  Public API
# ═══════════════════════════════════════════════════════════════════════

class DiagnosisEngine:
    """Stateless, rule-based diagnosis engine. No DB required."""

    @staticmethod
    def diagnose_single(req: DiagnosisRequest) -> DiagnosisResult:
        """Diagnose a single answer submission."""
        key = (req.is_correct, req.confidence)
        template = _DIAGNOSIS_TABLE[key]

        speed = _categorize_speed(req.response_time_seconds)
        severity = _adjust_severity(template["severity"], speed, req.is_correct)

        # Generate natural-language explanation
        nl_raw = ExplanationGenerator.generate(
            diagnosis_type=template["type"],
            confidence=req.confidence,
            speed=speed,
            is_correct=req.is_correct,
            topic=req.topic or "",
        )
        nl_explanation = NLExplanation(**nl_raw)

        return DiagnosisResult(
            question_id=req.question_id,
            diagnosis_type=template["type"],
            label=template["label"],
            icon=template["icon"],
            severity=severity,
            confidence_reading=template["confidence_reading"],
            explanation=template["explanation"],
            recommendation=template["recommendation"],
            speed_flag=speed,
            speed_note=_speed_note(speed, req.is_correct),
            confidence_score=template["confidence_score"],
            student_explanation=nl_explanation,
        )

    @staticmethod
    def diagnose_batch(req: BatchDiagnosisRequest) -> BatchDiagnosisResult:
        """Diagnose a full quiz session and produce aggregate insights."""
        diagnoses = [DiagnosisEngine.diagnose_single(a) for a in req.answers]

        correct = sum(1 for a in req.answers if a.is_correct)
        total = len(req.answers)
        incorrect = total - correct

        # Count by type
        counts = {
            "conceptual": 0,
            "careless": 0,
            "recall": 0,
            "low_confidence": 0,
            "reinforcement": 0,
            "mastered": 0,
        }
        type_map = {
            DiagnosisType.conceptual_misunderstanding: "conceptual",
            DiagnosisType.careless_mistake: "careless",
            DiagnosisType.recall_gap: "recall",
            DiagnosisType.low_confidence: "low_confidence",
            DiagnosisType.reinforcement_needed: "reinforcement",
            DiagnosisType.mastered: "mastered",
        }
        for d in diagnoses:
            bucket = type_map.get(d.diagnosis_type)
            if bucket:
                counts[bucket] += 1

        # Primary issue (excluding mastered)
        issue_counts = {k: v for k, v in counts.items() if k != "mastered" and v > 0}
        if issue_counts:
            primary = max(issue_counts, key=issue_counts.get)
        else:
            primary = "none"

        # Mentor tip
        tips = {
            "conceptual": "Focus on understanding WHY, not just HOW. Re-learn the core concepts before practicing more.",
            "careless": "Your knowledge is there — slow down, re-read questions, and double-check before confirming.",
            "recall": "Use spaced repetition: revisit weak topics at increasing intervals to move them to long-term memory.",
            "low_confidence": "You know more than you think! Track your accuracy to build objective self-trust.",
            "reinforcement": "You're almost there — a few more focused practice sessions will cement these concepts.",
            "none": "Great job! Keep building on your strengths and explore new topics.",
        }
        mentor_tip = tips.get(primary, tips["none"])

        # Speed profile
        avg_time = (
            sum(a.response_time_seconds for a in req.answers) / total
            if total > 0
            else 0
        )
        if avg_time < FAST_THRESHOLD:
            speed_profile = "You tend to rush through questions — take a breath before answering."
        elif avg_time > SLOW_THRESHOLD:
            speed_profile = "You take your time, which is careful — but practice speed to prep for timed exams."
        else:
            speed_profile = "Your pacing is well-balanced between speed and accuracy."

        # Label map
        label_map = {
            "conceptual": "Conceptual Gaps",
            "careless": "Careless Errors",
            "recall": "Recall Issues",
            "low_confidence": "Low Confidence",
            "reinforcement": "Needs Reinforcement",
            "none": "All Good",
        }

        summary = SessionSummary(
            conceptual_count=counts["conceptual"],
            careless_count=counts["careless"],
            recall_count=counts["recall"],
            low_confidence_count=counts["low_confidence"],
            reinforcement_count=counts["reinforcement"],
            mastered_count=counts["mastered"],
            primary_issue=label_map.get(primary, "None"),
            mentor_tip=mentor_tip,
            avg_response_time=round(avg_time, 1),
            speed_profile=speed_profile,
        )

        # Generate session-level narrative
        session_nl_raw = ExplanationGenerator.generate_session_narrative(
            total=total,
            correct=correct,
            primary_issue=label_map.get(primary, "All Good"),
            diagnosis_counts=counts,
        )
        session_narrative = SessionNarrative(**session_nl_raw)

        return BatchDiagnosisResult(
            learner_id=req.learner_id or "anonymous",
            total_questions=total,
            correct=correct,
            incorrect=incorrect,
            accuracy_pct=round((correct / total) * 100, 1) if total > 0 else 0,
            diagnoses=diagnoses,
            summary=summary,
            session_explanation=session_narrative,
        )
