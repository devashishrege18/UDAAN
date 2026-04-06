"""
Explanation Generator Service — creates step-by-step explanations for questions.
"""
from sqlalchemy.orm import Session

from app.models.quiz import Question, Option


class ExplanationGeneratorService:
    def __init__(self, db: Session):
        self.db = db

    def generate(self, question_id: str, learner_id: str = "") -> dict:
        """
        Generate a step-by-step explanation for a question.
        In production, integrate with an LLM for dynamic, learner-adapted explanations.
        """
        question = self.db.query(Question).filter(Question.id == question_id).first()
        if not question:
            return {
                "question_id": question_id,
                "correct_option": "",
                "explanation": "Question not found.",
                "steps": [],
                "tip": "",
            }

        correct_option = (
            self.db.query(Option)
            .filter(Option.question_id == question_id, Option.is_correct == True)
            .first()
        )

        # Use stored explanation or generate placeholder
        explanation_text = question.explanation or "Explanation coming soon — integrate LLM here."

        return {
            "question_id": question_id,
            "correct_option": correct_option.text if correct_option else "N/A",
            "explanation": explanation_text,
            "steps": self._break_into_steps(explanation_text),
            "tip": "Review this concept in your textbook for deeper understanding.",
        }

    def get_or_generate(self, question_id: str) -> dict:
        """Get existing explanation or generate a new one."""
        return self.generate(question_id)

    def _break_into_steps(self, explanation: str) -> list[str]:
        """Break a paragraph explanation into numbered steps."""
        sentences = [s.strip() for s in explanation.split(".") if s.strip()]
        return [f"Step {i + 1}: {s}." for i, s in enumerate(sentences[:5])]
