"""
Lightweight Mistake Classification Engine — stateless, rule-based.

Classifies learner mistakes using three input signals:
  1. Answer correctness (true / false)
  2. Confidence level   (high / medium / low)
  3. Response time       (seconds)

Classification Rules (priority order):
  ┌───┬──────────────────────────────┬──────────────────────────┐
  │ # │ Condition                    │ Label                    │
  ├───┼──────────────────────────────┼──────────────────────────┤
  │ 1 │ wrong + high confidence      │ conceptual_confusion     │
  │ 2 │ wrong + low confidence       │ low_confidence_gap       │
  │ 3 │ correct + low confidence     │ reinforcement_needed     │
  │ 4 │ wrong + fast response        │ careless_mistake         │
  │ 5 │ wrong + slow response        │ recall_issue             │
  └───┴──────────────────────────────┴──────────────────────────┘

When multiple rules match (e.g. wrong + high confidence + fast),
confidence-based rules (1-3) take priority over speed-based rules
(4-5), because confidence is explicitly stated by the learner while
speed is inferred — making interest-based rules more reliable.

Speed thresholds are configurable.
"""
from __future__ import annotations

from collections import Counter

from app.schemas.classification import (
    ClassificationRequest,
    ClassificationResult,
    BatchClassificationRequest,
    BatchClassificationResult,
    ConfidenceLevel,
    MistakeLabel,
)


# ── Speed thresholds (seconds) ───────────────────────────────────────
FAST_THRESHOLD: float = 10.0   # anything under 10s is "fast"
SLOW_THRESHOLD: float = 30.0   # anything over 30s is "slow"


def _speed_bucket(seconds: float) -> str:
    """Categorize response time into fast / normal / slow."""
    if seconds < FAST_THRESHOLD:
        return "fast"
    if seconds > SLOW_THRESHOLD:
        return "slow"
    return "normal"


# ── Rule definitions ─────────────────────────────────────────────────
# Each rule returns a full result dict or None if it doesn't match.

_LABEL_META: dict[MistakeLabel, dict] = {
    MistakeLabel.conceptual_confusion: {
        "display_label": "Conceptual Confusion",
        "rule_matched": "wrong + high confidence → conceptual confusion",
        "severity": "critical",
        "icon": "🔴",
        "suggestion": (
            "You were confident but wrong — revisit the core concept "
            "from scratch. Re-read the theory, then try basic problems."
        ),
    },
    MistakeLabel.low_confidence_gap: {
        "display_label": "Low Confidence Gap",
        "rule_matched": "wrong + low confidence → low confidence gap",
        "severity": "warning",
        "icon": "🟠",
        "suggestion": (
            "You weren't sure and got it wrong — this topic needs "
            "focused study. Use flashcards and spaced repetition."
        ),
    },
    MistakeLabel.reinforcement_needed: {
        "display_label": "Reinforcement Needed",
        "rule_matched": "correct + low confidence → reinforcement needed",
        "severity": "info",
        "icon": "🟡",
        "suggestion": (
            "You got it right but doubted yourself — keep practising "
            "to build confidence. You know more than you think!"
        ),
    },
    MistakeLabel.careless_mistake: {
        "display_label": "Careless Mistake",
        "rule_matched": "wrong + fast response → careless mistake",
        "severity": "warning",
        "icon": "⚡",
        "suggestion": (
            "You answered too quickly and got it wrong — slow down, "
            "re-read the question, and double-check before submitting."
        ),
    },
    MistakeLabel.recall_issue: {
        "display_label": "Recall Issue",
        "rule_matched": "wrong + slow response → recall issue",
        "severity": "warning",
        "icon": "🔵",
        "suggestion": (
            "You spent a long time but still got it wrong — the concept "
            "hasn't stuck yet. Try active recall and spaced repetition."
        ),
    },
    MistakeLabel.no_issue: {
        "display_label": "No Issue",
        "rule_matched": "correct answer with adequate confidence",
        "severity": "ok",
        "icon": "✅",
        "suggestion": "Great job! Move on to the next challenge.",
    },
}


# ═══════════════════════════════════════════════════════════════════════
#  Classification Engine
# ═══════════════════════════════════════════════════════════════════════

class MistakeClassificationEngine:
    """
    Pure-function, stateless classification engine.

    Call `classify()` for a single answer or `classify_batch()` for a
    full quiz session.  No database, no side effects.
    """

    # ── Single classification ────────────────────────────────────────
    @staticmethod
    def classify(req: ClassificationRequest) -> ClassificationResult:
        """
        Apply the 5-rule classification matrix.

        Priority order:
          1. Confidence-based rules (1–3) — explicit learner signal
          2. Speed-based rules (4–5)      — inferred from timing
          3. Default: no_issue
        """
        speed = _speed_bucket(req.response_time_seconds)
        label: MistakeLabel | None = None

        # ── Confidence-based rules (highest priority) ────────────
        if not req.is_correct and req.confidence == ConfidenceLevel.high:
            label = MistakeLabel.conceptual_confusion          # Rule 1

        elif not req.is_correct and req.confidence == ConfidenceLevel.low:
            label = MistakeLabel.low_confidence_gap             # Rule 2

        elif req.is_correct and req.confidence == ConfidenceLevel.low:
            label = MistakeLabel.reinforcement_needed           # Rule 3

        # ── Speed-based rules (lower priority) ───────────────────
        elif not req.is_correct and speed == "fast":
            label = MistakeLabel.careless_mistake               # Rule 4

        elif not req.is_correct and speed == "slow":
            label = MistakeLabel.recall_issue                   # Rule 5

        # ── Fallback ─────────────────────────────────────────────
        if label is None:
            label = MistakeLabel.no_issue

        meta = _LABEL_META[label]

        # ── Reasoning quality heuristic for subjective questions ──
        reasoning_quality = None
        if req.question_type == "subjective" and req.student_answer is not None:
            answer_len = len(req.student_answer.strip())
            if req.is_correct and req.confidence == ConfidenceLevel.low and answer_len > 30:
                reasoning_quality = "strong"    # knows it but doubts — deep thinker
            elif req.is_correct and answer_len > 20:
                reasoning_quality = "strong"
            elif req.is_correct and answer_len <= 20:
                reasoning_quality = "partial"   # correct but terse
            elif not req.is_correct and req.confidence == ConfidenceLevel.high and answer_len < 15:
                reasoning_quality = "weak"      # overconfident shallow attempt
            elif not req.is_correct and answer_len > 30:
                reasoning_quality = "partial"   # effort shown but wrong
            elif not req.is_correct and answer_len <= 5:
                reasoning_quality = "off_topic"  # barely attempted
            else:
                reasoning_quality = "weak"

        return ClassificationResult(
            label=label,
            display_label=meta["display_label"],
            rule_matched=meta["rule_matched"],
            severity=meta["severity"],
            icon=meta["icon"],
            suggestion=meta["suggestion"],
            is_correct=req.is_correct,
            confidence=req.confidence,
            response_time_seconds=req.response_time_seconds,
            speed_category=speed,
            question_id=req.question_id,
            topic=req.topic,
            question_type=req.question_type or "mcq",
            reasoning_quality=reasoning_quality,
        )

    # ── Batch classification ─────────────────────────────────────────
    @staticmethod
    def classify_batch(req: BatchClassificationRequest) -> BatchClassificationResult:
        """Classify every answer in a batch and produce a summary."""
        results = [MistakeClassificationEngine.classify(a) for a in req.answers]

        counts: Counter[str] = Counter(r.label.value for r in results)
        breakdown = {lbl.value: counts.get(lbl.value, 0) for lbl in MistakeLabel}

        # Primary issue = most common non-ok label
        issue_counts = {
            k: v for k, v in breakdown.items()
            if k != MistakeLabel.no_issue.value and v > 0
        }
        primary = max(issue_counts, key=issue_counts.get) if issue_counts else "none"

        return BatchClassificationResult(
            learner_id=req.learner_id or "anonymous",
            total=len(results),
            results=results,
            breakdown=breakdown,
            primary_issue=primary,
        )
