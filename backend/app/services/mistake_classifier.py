"""
Mistake Classifier Service — business logic for recording and classifying mistakes.
"""
from collections import Counter
from sqlalchemy.orm import Session

from app.models.mistake import MistakeRecord
from app.schemas.mistake import MistakeCreate, MistakeAnalysis


class MistakeClassifierService:
    def __init__(self, db: Session):
        self.db = db

    def record(self, payload: MistakeCreate) -> MistakeRecord:
        record = MistakeRecord(
            learner_id=payload.learner_id,
            question_id=payload.question_id,
            selected_option_id=payload.selected_option_id,
            mistake_type=payload.mistake_type,
            topic=payload.topic,
            notes=payload.notes,
        )
        self.db.add(record)
        self.db.commit()
        self.db.refresh(record)
        return record

    def get_by_learner(self, learner_id: str, limit: int = 50) -> list[MistakeRecord]:
        return (
            self.db.query(MistakeRecord)
            .filter(MistakeRecord.learner_id == learner_id)
            .order_by(MistakeRecord.created_at.desc())
            .limit(limit)
            .all()
        )

    def analyze(self, learner_id: str) -> MistakeAnalysis:
        mistakes = self.get_by_learner(learner_id, limit=500)
        total = len(mistakes)

        type_counts = Counter(m.mistake_type for m in mistakes)
        topic_counts = Counter(m.topic for m in mistakes if m.topic)

        # Top 5 weakest topics
        weak_topics = [t for t, _ in topic_counts.most_common(5)]

        return MistakeAnalysis(
            learner_id=learner_id,
            total_mistakes=total,
            conceptual=type_counts.get("conceptual", 0),
            careless=type_counts.get("careless", 0),
            knowledge_gap=type_counts.get("knowledge_gap", 0),
            misread=type_counts.get("misread", 0),
            most_common_type=type_counts.most_common(1)[0][0] if type_counts else "none",
            weak_topics=weak_topics,
        )

    def auto_classify(self, question_id: str, selected_option_id: str) -> dict:
        """
        Placeholder for AI-powered mistake classification.
        In production, analyze the question text, correct answer, and selected answer
        to determine whether the mistake is conceptual, careless, etc.
        """
        return {
            "question_id": question_id,
            "selected_option_id": selected_option_id,
            "suggested_type": "conceptual",
            "confidence": 0.7,
            "reasoning": "Placeholder — integrate LLM for real classification.",
        }
