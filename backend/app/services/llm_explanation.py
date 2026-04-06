"""
LLM Explanation Service — generates student-friendly explanations
from mistake classification labels using an LLM (OpenAI), with a
robust template fallback if the API key is missing or the call fails.

Architecture:
  ┌──────────────┐    ┌─────────────────┐    ┌──────────────────┐
  │  /api/       │───▶│ LLMExplanation  │───▶│ OpenAI GPT-4o    │
  │  mistakes/   │    │ Service         │    │ (or fallback     │
  │  explain     │    │                 │    │  templates)      │
  └──────────────┘    └─────────────────┘    └──────────────────┘

The LLM is prompted with a strict system persona (caring tutor)
and returns structured JSON that maps directly to ExplainResponse.
"""
from __future__ import annotations

import json
import logging
import random
from typing import Optional

from app.config import settings
from app.schemas.llm_explanation import (
    ExplainRequest,
    ExplainResponse,
    BatchExplainRequest,
    BatchExplainResponse,
    MistakeLabel,
)

logger = logging.getLogger(__name__)

# ═══════════════════════════════════════════════════════════════════════
#  Template Fallback (used when LLM is unavailable)
# ═══════════════════════════════════════════════════════════════════════

_TEMPLATES: dict[MistakeLabel, dict] = {
    MistakeLabel.conceptual_confusion: {
        "what_happened": [
            "You felt confident about your answer, but it was wrong — this means there's a mix-up in how you understand the concept.",
            "You were sure you had it right, but the core idea wasn't quite clicking yet.",
        ],
        "why_it_matters": [
            "If you keep practising without fixing the misunderstanding, you'll keep making the same mistake. It's like driving confidently in the wrong direction — you need to fix the map first.",
            "This kind of mistake is sneaky because you don't know what you don't know. Catching it now saves a lot of confusion later.",
        ],
        "what_to_do": [
            "Go back to the basics: re-read the definition, watch a short explainer video, and then try simple problems before moving to harder ones.",
            "Try explaining the concept in your own words. If you get stuck, that's exactly where the gap is. Fill that gap first.",
        ],
        "encouragement": [
            "Don't worry — every strong student has rebuilt a concept from scratch. This is how real understanding is born!",
            "This feels tough now, but once you see the 'aha' moment, this will become one of your strongest topics. 💪",
        ],
        "tone": "supportive",
    },
    MistakeLabel.careless_mistake: {
        "what_happened": [
            "You know the concept — but you answered too quickly and a small detail slipped through.",
            "This was a near-miss! You understood the idea but made a slip in the final step.",
        ],
        "why_it_matters": [
            "Careless mistakes add up in exams. The good news? They're the easiest type to fix — it's not about knowledge, it's about habits.",
            "In a real exam, these small slips can cost precious marks. A simple habit change can eliminate most of them.",
        ],
        "what_to_do": [
            "Next time, try this: after picking your answer, count to three and re-read the question before confirming. That tiny pause makes a huge difference.",
            "Build a mental checklist: Did I read the full question? Did I check the units? Did I verify my working? A quick scan catches most careless errors.",
        ],
        "encouragement": [
            "The fact that you understand the concept is already a big win! Now it's just about tightening up the details. You've got this! ✨",
            "This is one of the easiest mistake types to fix. A little extra attention and you'll nail it every time.",
        ],
        "tone": "encouraging",
    },
    MistakeLabel.recall_issue: {
        "what_happened": [
            "You spent time thinking about it but still couldn't get it right — this concept hasn't fully settled in your memory yet.",
            "This topic feels fuzzy right now. You've seen it before, but it hasn't stuck yet — and that's completely normal.",
        ],
        "why_it_matters": [
            "Your brain needs to see a concept multiple times before it files it as 'important.' One exposure isn't enough — repetition is the key.",
            "Right now this concept is in the early stages of learning. Without revisiting it, it'll fade. With a few more reviews, it'll stick for good.",
        ],
        "what_to_do": [
            "Use spaced repetition: revisit this concept tonight, again in 2 days, then in a week. Your brain will do the rest — it's designed for this!",
            "Write the key idea on a flashcard. Review it three times this week, each time with a different practice problem. That's how memories become permanent.",
        ],
        "encouragement": [
            "Every expert was once where you are now. Keep showing up, keep reviewing, and this concept will become second nature. 🌱",
            "Learning isn't a straight line — some topics need extra time, and that's perfectly okay. You're making progress!",
        ],
        "tone": "patient",
    },
    MistakeLabel.low_confidence_gap: {
        "what_happened": [
            "You weren't sure about the answer and got it wrong — this topic needs more focused study.",
            "Both your confidence and your answer were off — this means the topic is still very new to you.",
        ],
        "why_it_matters": [
            "When you don't feel confident and get it wrong, it's a clear signal that this concept needs dedicated learning time — not just more practice.",
            "This gap is fixable, but it needs targeted attention. Random practice won't help as much as focused study on this specific topic.",
        ],
        "what_to_do": [
            "Start with the fundamentals: read a clear explanation of the concept, take notes, then try 3–5 basic problems. Build from the ground up.",
            "Use flashcards and active recall for this topic. Ask yourself 'what do I know about this?' before looking at the answer — that's how learning works.",
        ],
        "encouragement": [
            "Identifying a gap is the first step to filling it. You're already on the right track by recognising this! 🎯",
            "Everyone has topics that need extra work. Focusing on this now will pay off big time later. Keep going!",
        ],
        "tone": "supportive",
    },
    MistakeLabel.reinforcement_needed: {
        "what_happened": [
            "You got the answer right — nice! But you weren't fully confident, which means the concept hasn't become automatic yet.",
            "Good news: you knew the answer! But you doubted yourself, which means your knowledge is ahead of your self-trust.",
        ],
        "why_it_matters": [
            "Under exam pressure, low confidence leads to second-guessing — which sometimes means changing a right answer to a wrong one. Building confidence protects your score.",
            "You have the knowledge, but it's not solid enough to feel 'easy' yet. A few more practice rounds will turn 'I think so' into 'I know so.'",
        ],
        "what_to_do": [
            "Track your accuracy on this topic over the next 10 questions. When you see the numbers, your confidence will naturally catch up.",
            "Practice under timed conditions — when you see yourself getting them right even under pressure, self-trust follows automatically.",
        ],
        "encouragement": [
            "You already know more than you think! Your brain just needs a few more reps to believe it. You're closer to mastery than you realise. 🌟",
            "The hardest part — understanding the concept — is already done. Now it's just about building confidence. You've got this!",
        ],
        "tone": "reassuring",
    },
    MistakeLabel.no_issue: {
        "what_happened": [
            "You got it right and you were confident about it — this is exactly what mastery looks like!",
            "Correct answer with good confidence — you truly understand this concept.",
        ],
        "why_it_matters": [
            "This means you've moved past learning into real understanding. This concept is solid in your mental framework.",
            "When confidence and correctness align, it's a sign of deep, durable knowledge. Well done!",
        ],
        "what_to_do": [
            "Move on to harder variants of this topic, or explore adjacent concepts to widen your knowledge.",
            "Consider helping a peer with this concept — teaching is the ultimate form of retention and deepens your own understanding.",
        ],
        "encouragement": [
            "This is what success looks like! Carry this energy into new challenges. 🏆",
            "Be proud of this one — you earned it through real understanding. Keep building!",
        ],
        "tone": "celebratory",
    },
}


def _template_explain(req: ExplainRequest) -> ExplainResponse:
    """Generate explanation from local templates (no LLM required)."""
    tmpl = _TEMPLATES[req.label]

    what_happened = random.choice(tmpl["what_happened"])
    why_it_matters = random.choice(tmpl["why_it_matters"])
    what_to_do = random.choice(tmpl["what_to_do"])
    encouragement = random.choice(tmpl["encouragement"])

    # Add topic context if available
    if req.topic:
        what_happened = f"On the topic of {req.topic}: " + what_happened[0].lower() + what_happened[1:]

    # Add name if available
    greeting = ""
    if req.learner_name:
        greeting = f"Hey {req.learner_name}! "

    explanation = f"{greeting}{what_happened} {why_it_matters} {what_to_do} {encouragement}"

    return ExplainResponse(
        label=req.label,
        explanation=explanation,
        what_happened=what_happened,
        why_it_matters=why_it_matters,
        what_to_do=what_to_do,
        encouragement=encouragement,
        tone=tmpl["tone"],
        source="template",
    )


# ═══════════════════════════════════════════════════════════════════════
#  LLM-Powered Explanation
# ═══════════════════════════════════════════════════════════════════════

_SYSTEM_PROMPT = """\
You are UDAAN's friendly learning mentor. A student just completed a quiz \
question and the system classified their mistake. Your job is to explain \
the classification to the student in a simple, supportive, easy-to-understand way.

Rules:
- Write at a 7th-grade reading level. No jargon.
- Be warm, supportive, and encouraging — like a caring older sibling.
- Keep each section to 1–2 sentences.
- Use "you" language, not "the student".
- Never blame or shame. Always end on a positive note.
- If a topic is provided, weave it naturally into your explanation.
- If a learner name is provided, address them by name.

You MUST respond with valid JSON matching this exact structure:
{
    "what_happened": "One clear sentence explaining what this mistake type means",
    "why_it_matters": "One sentence on why this matters for their learning",
    "what_to_do": "One concrete, specific action they can take right now",
    "encouragement": "A warm, motivational closing message"
}

Do NOT include any text outside the JSON object.\
"""

_LABEL_DESCRIPTIONS: dict[MistakeLabel, str] = {
    MistakeLabel.conceptual_confusion: (
        "CONCEPTUAL CONFUSION: The student answered incorrectly but was highly "
        "confident. They have a fundamental misunderstanding of the concept."
    ),
    MistakeLabel.careless_mistake: (
        "CARELESS MISTAKE: The student answered incorrectly and very quickly. "
        "They likely know the concept but rushed and made a careless error."
    ),
    MistakeLabel.recall_issue: (
        "RECALL ISSUE: The student answered incorrectly and took a long time. "
        "They tried to remember but the concept hasn't stuck in memory yet."
    ),
    MistakeLabel.low_confidence_gap: (
        "LOW CONFIDENCE GAP: The student answered incorrectly and had low "
        "confidence. They know they don't understand this topic well."
    ),
    MistakeLabel.reinforcement_needed: (
        "REINFORCEMENT NEEDED: The student answered correctly but with low "
        "confidence. They know the material but doubt themselves."
    ),
    MistakeLabel.no_issue: (
        "NO ISSUE / MASTERED: The student answered correctly with adequate "
        "confidence. No learning gap detected."
    ),
}


async def _llm_explain(req: ExplainRequest) -> ExplainResponse | None:
    """
    Call OpenAI to generate a student-friendly explanation.
    Returns None if the call fails (caller should fall back to templates).
    """
    api_key = settings.OPENAI_API_KEY
    if not api_key:
        return None

    try:
        import httpx

        user_msg_parts = [_LABEL_DESCRIPTIONS[req.label]]
        if req.topic:
            user_msg_parts.append(f"Topic: {req.topic}")
        if req.learner_name:
            user_msg_parts.append(f"Student name: {req.learner_name}")

        payload = {
            "model": "gpt-4o-mini",
            "temperature": 0.7,
            "max_tokens": 300,
            "messages": [
                {"role": "system", "content": _SYSTEM_PROMPT},
                {"role": "user", "content": "\n".join(user_msg_parts)},
            ],
        }

        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                "https://api.openai.com/v1/chat/completions",
                json=payload,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
            )
            resp.raise_for_status()

        data = resp.json()
        content = data["choices"][0]["message"]["content"].strip()

        # Parse the JSON response from the LLM
        parsed = json.loads(content)

        # Tone mapping
        tone_map = {
            MistakeLabel.conceptual_confusion: "supportive",
            MistakeLabel.careless_mistake: "encouraging",
            MistakeLabel.recall_issue: "patient",
            MistakeLabel.low_confidence_gap: "supportive",
            MistakeLabel.reinforcement_needed: "reassuring",
            MistakeLabel.no_issue: "celebratory",
        }

        # Build full narrative
        greeting = f"Hey {req.learner_name}! " if req.learner_name else ""
        explanation = (
            f"{greeting}{parsed['what_happened']} "
            f"{parsed['why_it_matters']} "
            f"{parsed['what_to_do']} "
            f"{parsed['encouragement']}"
        )

        return ExplainResponse(
            label=req.label,
            explanation=explanation,
            what_happened=parsed["what_happened"],
            why_it_matters=parsed["why_it_matters"],
            what_to_do=parsed["what_to_do"],
            encouragement=parsed["encouragement"],
            tone=tone_map.get(req.label, "supportive"),
            source="llm",
        )

    except Exception as e:
        logger.warning("LLM explanation failed, falling back to templates: %s", e)
        return None


# ═══════════════════════════════════════════════════════════════════════
#  Public API
# ═══════════════════════════════════════════════════════════════════════

class LLMExplanationService:
    """
    Generates student-friendly explanations from mistake classification labels.

    Uses OpenAI GPT when available; gracefully falls back to curated
    templates so the system always works — even offline.
    """

    @staticmethod
    async def explain(req: ExplainRequest) -> ExplainResponse:
        """
        Generate a single explanation.
        Tries LLM first, falls back to templates.
        """
        # Try LLM
        result = await _llm_explain(req)
        if result is not None:
            return result

        # Fallback to templates
        return _template_explain(req)

    @staticmethod
    async def explain_batch(req: BatchExplainRequest) -> BatchExplainResponse:
        """Generate explanations for multiple labels."""
        results = []
        source = "template"  # will be "llm" if any LLM call succeeds
        for item in req.labels:
            r = await LLMExplanationService.explain(item)
            results.append(r)
            if r.source == "llm":
                source = "llm"

        return BatchExplainResponse(
            explanations=results,
            source=source,
        )

    @staticmethod
    def explain_sync(req: ExplainRequest) -> ExplainResponse:
        """Synchronous version — always uses templates (no LLM)."""
        return _template_explain(req)
