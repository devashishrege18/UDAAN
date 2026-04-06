"""
Diagnosis Explanation Generator — produces natural, student-friendly language
from raw diagnosis signals (correctness × confidence × speed).

This module speaks like a caring mentor, not a system. Every output sentence
is written for a student who needs encouragement, clarity, and specific actions.

No database. No LLM. Pure template logic with contextual variation.
"""
from __future__ import annotations

import random
from app.schemas.diagnosis import (
    DiagnosisType,
    ConfidenceLevel,
    SpeedCategory,
)


# ═══════════════════════════════════════════════════════════════════════
#  Natural Language Templates
#
#  Each template bank contains multiple variants so responses feel
#  human, not robotic. The generator picks one randomly per call.
# ═══════════════════════════════════════════════════════════════════════

_OPENING: dict[DiagnosisType, list[str]] = {
    DiagnosisType.conceptual_misunderstanding: [
        "It looks like there's a mix-up in how you understand this concept.",
        "You seem confident, but the core idea hasn't clicked yet.",
        "Your instinct was strong — but it pointed in the wrong direction this time.",
        "This one tripped you up at the concept level, not the application level.",
    ],
    DiagnosisType.careless_mistake: [
        "You seem to know the concept partially, but the application step caused confusion.",
        "You had the right idea — a small slip at the end threw off the answer.",
        "This looks like a near-miss, not a knowledge gap.",
        "You were close! The concept is there, but a detail got lost along the way.",
    ],
    DiagnosisType.recall_gap: [
        "This topic feels new or fuzzy to you right now, and that's okay.",
        "It seems like this concept hasn't fully settled in your memory yet.",
        "You're still building your understanding here — that's completely normal.",
        "This one needs more time in your brain to stick. We'll get there.",
    ],
    DiagnosisType.low_confidence: [
        "Here's the thing — you actually knew this! You just didn't trust yourself.",
        "Your brain had the right answer; your confidence needs to catch up.",
        "You're underestimating yourself on this one.",
        "Good news: you got it right. The only gap here is believing you can.",
    ],
    DiagnosisType.reinforcement_needed: [
        "You're on the right track — this concept is almost fully yours.",
        "You understand this, but it hasn't become automatic yet.",
        "One more round of practice and this will feel like second nature.",
        "The foundation is solid. Just needs a bit more reinforcement.",
    ],
    DiagnosisType.mastered: [
        "You nailed this one — the concept is clearly solid in your mind.",
        "This is exactly how mastery looks: confident and correct.",
        "You own this concept. No hesitation, no doubt.",
        "This is your strong suit — keep building on it.",
    ],
}


_BODY: dict[DiagnosisType, list[str]] = {
    DiagnosisType.conceptual_misunderstanding: [
        (
            "When you feel sure about something but get it wrong, it usually means "
            "you've learned a version of the concept that's slightly off. "
            "The good news? Once you see where the misunderstanding is, "
            "it clicks fast."
        ),
        (
            "Think of it like taking a wrong turn with confidence — you need to "
            "go back to the map (the theory), not just drive faster. "
            "Revisiting the basics will fix this quickly."
        ),
        (
            "Your brain has built a mental model for this topic, but it has a flaw. "
            "Instead of practicing more problems, go back to the definition and "
            "rebuild your understanding from scratch."
        ),
    ],
    DiagnosisType.careless_mistake: [
        (
            "You understand the concept well enough — the issue was in execution, "
            "not understanding. Maybe you misread the question, skipped a step, "
            "or made a small arithmetic error."
        ),
        (
            "This is the frustrating kind of mistake — you know the material! "
            "The fix is simple: slow down in the last 10 seconds before confirming "
            "your answer. Re-read the question one more time."
        ),
        (
            "Careless mistakes often happen when we feel 'pretty sure' and rush to "
            "move on. Train yourself to pause and verify before clicking submit."
        ),
    ],
    DiagnosisType.recall_gap: [
        (
            "When both your confidence and your answer are off, it means this topic "
            "is still in the early stages of learning. That's not a problem — "
            "it just means you need to see it a few more times."
        ),
        (
            "Learning happens in layers. Right now this concept is in layer one — "
            "you've seen it but haven't internalized it. Revisiting it tomorrow "
            "and again next week will move it deeper."
        ),
        (
            "Your brain files things as 'important' when it sees them repeatedly. "
            "One exposure isn't enough. Space out your review sessions and "
            "this will stick."
        ),
    ],
    DiagnosisType.low_confidence: [
        (
            "This is actually a great sign! You have the knowledge — you just "
            "need to build trust in it. Many students know more than they realize; "
            "they just haven't proven it to themselves yet."
        ),
        (
            "The gap here isn't knowledge — it's self-belief. Try tracking your "
            "accuracy over 10 questions on this topic. When you see the numbers, "
            "your confidence will follow."
        ),
        (
            "Under exam pressure, low confidence leads to second-guessing, "
            "which leads to changing correct answers to wrong ones. "
            "Practice trusting your first instinct on topics you actually know."
        ),
    ],
    DiagnosisType.reinforcement_needed: [
        (
            "You clearly understand the idea — you just need a bit more practice "
            "to make it automatic. Think of it like learning to drive: you know "
            "the rules, but you still think consciously about every step."
        ),
        (
            "A few more deliberate practice sessions will move this concept "
            "from 'I think I know it' to 'I definitely know it.' "
            "Try teaching it to a friend — that's the fastest way to lock it in."
        ),
        (
            "You're in the 'almost there' zone. The concept makes sense when you "
            "see it, but you need it to be retrievable without hints. "
            "Do 3–5 more problems and you'll feel the difference."
        ),
    ],
    DiagnosisType.mastered: [
        (
            "When you're both confident and correct, it means the concept has "
            "moved from learning to mastery. You don't need to review this one — "
            "instead, challenge yourself with harder variations."
        ),
        (
            "This is the gold standard of learning: you knew it, and you knew "
            "that you knew it. Keep building on this strength."
        ),
        (
            "Mastered topics become your foundation for harder concepts. "
            "Consider helping a peer with this topic — teaching is the ultimate "
            "form of retention."
        ),
    ],
}


# ── Speed-contextual add-ons ─────────────────────────────────────────

_SPEED_ADDON: dict[tuple[SpeedCategory, bool], list[str]] = {
    (SpeedCategory.fast, False): [
        "Also, you answered pretty quickly — taking an extra 5 seconds to re-read the question might have caught this.",
        "It looks like you rushed a bit. On tricky questions, slow is actually fast.",
        "Quick answering works for easy ones, but for this difficulty level, a pause before confirming helps a lot.",
    ],
    (SpeedCategory.fast, True): [
        "And you were quick about it too — nice reflexes!",
        "Speed plus accuracy? That's the combo. Well done.",
    ],
    (SpeedCategory.slow, False): [
        "You took your time on this one, which is good — but since the answer was still off, the issue is with the concept itself, not your effort.",
        "Spending more time didn't help here because the underlying understanding needs work. Don't just re-read — try a different angle.",
    ],
    (SpeedCategory.slow, True): [
        "You took a while, but you got there! With more practice, you'll speed up naturally.",
        "The think-time shows you're processing carefully. As this concept becomes more familiar, you'll answer faster without losing accuracy.",
    ],
    (SpeedCategory.normal, False): [
        "Your pacing was fine — the issue isn't about speed, it's about the concept.",
    ],
    (SpeedCategory.normal, True): [
        "Your pacing was just right for this question.",
    ],
}


# ── Action step templates ────────────────────────────────────────────

_ACTIONS: dict[DiagnosisType, list[str]] = {
    DiagnosisType.conceptual_misunderstanding: [
        "Here's what to do: go back to the textbook definition, watch a short explainer video, and then try 2–3 basic problems before attempting harder ones.",
        "Start fresh with this topic. Read the 'why' behind the formula, not just the 'how.' Then rebuild step by step.",
        "Try explaining this concept out loud in your own words. If you get stuck, that's exactly where the gap is.",
    ],
    DiagnosisType.careless_mistake: [
        "Next time, try this: after picking your answer, count to three and re-read the question before confirming.",
        "Build a personal checklist: Did I read the entire question? Did I check the units? Did I verify my arithmetic?",
        "Practice 'option elimination' — cross out answers you're sure are wrong before picking the right one.",
    ],
    DiagnosisType.recall_gap: [
        "Write this concept on a flashcard. Review it tonight, then again in 2 days, then in a week. Your brain will do the rest.",
        "Try the 'explain it to a 5-year-old' technique. If you can't simplify it, you haven't learned it yet.",
        "Revisit the key formula or definition 3 times this week, each time with a fresh practice problem.",
    ],
    DiagnosisType.low_confidence: [
        "Track your accuracy for the next 10 questions on this topic. The data will show you how capable you actually are.",
        "Before your next quiz, remind yourself: 'I've practiced this. I know this.' Positive self-talk actually works.",
        "Practice under timed conditions — when you see yourself getting them right under pressure, confidence follows.",
    ],
    DiagnosisType.reinforcement_needed: [
        "Do 3–5 more practice problems on exactly this topic. No new concepts — just repetition until it feels effortless.",
        "Try teaching this concept to a classmate. If you can explain it clearly, you've mastered it.",
        "Space out your review: practice today, skip a day, then practice again. This builds durable memory.",
    ],
    DiagnosisType.mastered: [
        "Move on to a harder variant of this topic, or explore an adjacent concept to widen your knowledge.",
        "You could help someone else learn this — teaching deepens your own understanding even further.",
        "Challenge yourself: can you solve this type of problem in half the time? Speed-drill for exam readiness.",
    ],
}


# ── Encouragement closers ────────────────────────────────────────────

_CLOSERS: dict[DiagnosisType, list[str]] = {
    DiagnosisType.conceptual_misunderstanding: [
        "Don't worry — every strong student has had to rebuild a concept at some point. This is growth.",
        "This feels tough now, but once you see the 'aha!' moment, it'll be one of your strongest topics.",
    ],
    DiagnosisType.careless_mistake: [
        "The fact that you know the concept is already a win. Now it's just about tightening up the details.",
        "This is one of the easiest mistake types to fix. A little discipline will go a long way.",
    ],
    DiagnosisType.recall_gap: [
        "Every expert started exactly where you are now. Keep showing up, and this concept will become yours.",
        "Learning is not a straight line — it's okay to need more time with certain topics.",
    ],
    DiagnosisType.low_confidence: [
        "Remember: you already got this right. Your brain is ahead of your feelings. Trust the work you've put in.",
        "Confidence is a skill you can build, just like any other. You're on your way.",
    ],
    DiagnosisType.reinforcement_needed: [
        "You're genuinely close to mastering this. A small push and it's yours forever.",
        "The hardest part is already done — you understand it. Now just lock it in.",
    ],
    DiagnosisType.mastered: [
        "This is what success looks like. Carry this energy into new challenges!",
        "Be proud of this one. You earned it through real understanding.",
    ],
}


# ═══════════════════════════════════════════════════════════════════════
#  Public API
# ═══════════════════════════════════════════════════════════════════════

class ExplanationGenerator:
    """
    Generates natural, student-friendly explanations from diagnosis signals.
    Stateless — no DB required. Uses template banks with random variation
    so repeated calls don't feel robotic.
    """

    @staticmethod
    def generate(
        diagnosis_type: DiagnosisType,
        confidence: ConfidenceLevel,
        speed: SpeedCategory,
        is_correct: bool,
        topic: str = "",
    ) -> dict:
        """
        Generate a full natural-language explanation for a diagnosis.

        Returns a dict with:
          - narrative: the full paragraph explanation (all parts stitched)
          - opening: the opening sentence
          - body: the detailed reasoning
          - speed_context: speed-related add-on
          - action_step: specific next step
          - encouragement: motivational closer
          - tone: emotional tone of the explanation
        """
        opening = random.choice(_OPENING[diagnosis_type])
        body = random.choice(_BODY[diagnosis_type])
        speed_addon = random.choice(_SPEED_ADDON.get((speed, is_correct), [""]))
        action = random.choice(_ACTIONS[diagnosis_type])
        closer = random.choice(_CLOSERS[diagnosis_type])

        # Add topic context to opening if available
        if topic:
            topic_prefix = f"On the topic of {topic}: "
            opening = topic_prefix + opening[0].lower() + opening[1:]

        # Build the full narrative
        parts = [opening, body]
        if speed_addon:
            parts.append(speed_addon)
        parts.append(action)
        parts.append(closer)

        narrative = " ".join(parts)

        # Determine emotional tone
        tone_map = {
            DiagnosisType.conceptual_misunderstanding: "supportive-corrective",
            DiagnosisType.careless_mistake: "encouraging",
            DiagnosisType.recall_gap: "patient",
            DiagnosisType.low_confidence: "reassuring",
            DiagnosisType.reinforcement_needed: "motivating",
            DiagnosisType.mastered: "celebratory",
        }

        return {
            "narrative": narrative,
            "opening": opening,
            "body": body,
            "speed_context": speed_addon,
            "action_step": action,
            "encouragement": closer,
            "tone": tone_map.get(diagnosis_type, "neutral"),
        }

    @staticmethod
    def generate_session_narrative(
        total: int,
        correct: int,
        primary_issue: str,
        diagnosis_counts: dict[str, int],
    ) -> dict:
        """
        Generate a natural-language session summary paragraph.

        Returns a dict with:
          - narrative: full session summary
          - greeting: opening line
          - performance_note: accuracy interpretation
          - pattern_insight: what the mistake pattern reveals
          - next_step: what to focus on
        """
        pct = round((correct / total) * 100) if total > 0 else 0
        incorrect = total - correct

        # Greeting
        if pct >= 80:
            greeting = "Impressive session! You're performing at a high level."
        elif pct >= 60:
            greeting = "Good effort! You got more right than wrong, which is solid."
        elif pct >= 40:
            greeting = "Not bad — you're building a foundation. Let's see what to work on."
        else:
            greeting = "Tough round, but every master was once a beginner. Let's break it down."

        # Performance note
        performance_note = (
            f"You answered {correct} out of {total} questions correctly ({pct}%). "
        )
        if incorrect == 0:
            performance_note += "A perfect score — that's rare and well-earned!"
        elif incorrect <= 2:
            performance_note += "Just a couple of slips — you're clearly close to mastering this material."
        else:
            performance_note += f"There were {incorrect} incorrect answers, which gives us great data to learn from."

        # Pattern insight
        pattern_lines = []
        if diagnosis_counts.get("conceptual", 0) > 0:
            n = diagnosis_counts["conceptual"]
            pattern_lines.append(
                f"{n} question{'s' if n > 1 else ''} showed a conceptual misunderstanding — "
                "meaning you felt confident but the core idea needs revisiting."
            )
        if diagnosis_counts.get("careless", 0) > 0:
            n = diagnosis_counts["careless"]
            pattern_lines.append(
                f"{n} question{'s' if n > 1 else ''} looked like a careless mistake — "
                "you knew the concept but lost it in the details."
            )
        if diagnosis_counts.get("recall", 0) > 0:
            n = diagnosis_counts["recall"]
            pattern_lines.append(
                f"{n} question{'s' if n > 1 else ''} flagged a recall gap — "
                "these topics need more repetition to stick."
            )
        if diagnosis_counts.get("low_confidence", 0) > 0:
            n = diagnosis_counts["low_confidence"]
            pattern_lines.append(
                f"{n} correct answer{'s' if n > 1 else ''} came with low confidence — "
                "you know more than you think!"
            )

        if not pattern_lines:
            pattern_insight = "No major issue patterns were detected. You're in great shape."
        else:
            pattern_insight = " ".join(pattern_lines)

        # Next step
        next_steps = {
            "Conceptual Gaps": "Focus your next session on re-learning the concepts you got wrong with high confidence. Go back to the 'why' before the 'how.'",
            "Careless Errors": "Your next goal: slow down by 5 seconds per question. Re-read before confirming. That small habit will eliminate most of these.",
            "Recall Issues": "Make flashcards for the topics you couldn't recall. Review them tonight and again in 3 days — spaced repetition is your friend.",
            "Low Confidence": "Take 10 practice questions on your weak-confidence topics. When you see the accuracy, your confidence will follow.",
            "Needs Reinforcement": "Do a focused drill: 5 problems on each topic that needs reinforcement. Repetition turns understanding into mastery.",
            "All Good": "Keep exploring new topics and challenging yourself! You've earned it.",
        }
        next_step = next_steps.get(primary_issue, next_steps["All Good"])

        narrative = f"{greeting} {performance_note} {pattern_insight} {next_step}"

        return {
            "narrative": narrative,
            "greeting": greeting,
            "performance_note": performance_note,
            "pattern_insight": pattern_insight,
            "next_step": next_step,
        }
