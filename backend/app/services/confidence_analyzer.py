"""
Confidence Analyzer Service — business logic for confidence tracking and analytics.
"""
from sqlalchemy.orm import Session

from app.models.confidence import ConfidenceEntry
from app.schemas.confidence import ConfidenceCreate, ConfidenceSummary


class ConfidenceAnalyzerService:
    def __init__(self, db: Session):
        self.db = db

    def record(self, payload: ConfidenceCreate) -> ConfidenceEntry:
        entry = ConfidenceEntry(
            learner_id=payload.learner_id,
            question_id=payload.question_id,
            confidence_level=payload.confidence_level,
            was_correct=payload.was_correct,
        )
        self.db.add(entry)
        self.db.commit()
        self.db.refresh(entry)
        return entry

    def get_by_learner(self, learner_id: str) -> list[ConfidenceEntry]:
        return (
            self.db.query(ConfidenceEntry)
            .filter(ConfidenceEntry.learner_id == learner_id)
            .order_by(ConfidenceEntry.created_at.desc())
            .all()
        )

    def get_summary(self, learner_id: str) -> ConfidenceSummary:
        entries = self.get_by_learner(learner_id)
        total = len(entries)

        if total == 0:
            return ConfidenceSummary(
                learner_id=learner_id,
                total_entries=0,
                avg_confidence=0.0,
                accuracy_when_confident=0.0,
                accuracy_when_unsure=0.0,
                overconfidence_rate=0.0,
            )

        avg_conf = sum(e.confidence_level for e in entries) / total

        confident = [e for e in entries if e.confidence_level >= 4]
        unsure = [e for e in entries if e.confidence_level <= 2]

        acc_confident = (
            sum(1 for e in confident if e.was_correct) / len(confident) * 100
            if confident else 0.0
        )
        acc_unsure = (
            sum(1 for e in unsure if e.was_correct) / len(unsure) * 100
            if unsure else 0.0
        )

        wrong_confident = [e for e in confident if not e.was_correct]
        overconfidence = len(wrong_confident) / total * 100 if total else 0.0

        return ConfidenceSummary(
            learner_id=learner_id,
            total_entries=total,
            avg_confidence=round(avg_conf, 2),
            accuracy_when_confident=round(acc_confident, 1),
            accuracy_when_unsure=round(acc_unsure, 1),
            overconfidence_rate=round(overconfidence, 1),
        )
