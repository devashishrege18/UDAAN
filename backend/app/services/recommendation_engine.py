"""
Recommendation Engine Service — generates personalized learning recommendations.
"""
from datetime import datetime
from sqlalchemy.orm import Session

from app.models.recommendation import Recommendation
from app.models.mistake import MistakeRecord
from app.schemas.recommendation import RecommendationCreate, RecommendationBundle


class RecommendationEngineService:
    def __init__(self, db: Session):
        self.db = db

    def create(self, payload: RecommendationCreate) -> Recommendation:
        rec = Recommendation(
            learner_id=payload.learner_id,
            topic=payload.topic,
            resource_type=payload.resource_type,
            resource_url=payload.resource_url,
            priority=payload.priority,
            reason=payload.reason,
        )
        self.db.add(rec)
        self.db.commit()
        self.db.refresh(rec)
        return rec

    def get_bundle(self, learner_id: str) -> RecommendationBundle:
        recs = (
            self.db.query(Recommendation)
            .filter(
                Recommendation.learner_id == learner_id,
                Recommendation.is_completed == "false",
            )
            .order_by(Recommendation.priority.desc())
            .all()
        )
        return RecommendationBundle(
            learner_id=learner_id,
            recommendations=recs,
            generated_at=datetime.utcnow(),
        )

    def generate(self, learner_id: str) -> RecommendationBundle:
        """
        Auto-generate recommendations based on mistake patterns.
        In production, use LLM + mistake analysis for smarter recommendations.
        """
        # Find weak topics from mistakes
        from collections import Counter

        mistakes = (
            self.db.query(MistakeRecord)
            .filter(MistakeRecord.learner_id == learner_id)
            .all()
        )
        topic_counts = Counter(m.topic for m in mistakes if m.topic)
        weak_topics = [t for t, _ in topic_counts.most_common(3)]

        new_recs = []
        for i, topic in enumerate(weak_topics):
            rec = Recommendation(
                learner_id=learner_id,
                topic=topic,
                resource_type="practice",
                priority=round(1.0 - (i * 0.2), 1),
                reason=f"You've made multiple mistakes in '{topic}'. Practice more!",
            )
            self.db.add(rec)
            new_recs.append(rec)

        self.db.commit()
        for r in new_recs:
            self.db.refresh(r)

        return RecommendationBundle(
            learner_id=learner_id,
            recommendations=new_recs,
            generated_at=datetime.utcnow(),
        )

    def mark_completed(self, recommendation_id: str) -> Recommendation:
        rec = self.db.query(Recommendation).filter(Recommendation.id == recommendation_id).first()
        if rec:
            rec.is_completed = "true"
            self.db.commit()
            self.db.refresh(rec)
        return rec
