"""
Confidence input ORM model.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class ConfidenceEntry(Base):
    __tablename__ = "confidence_entries"

    id = Column(String, primary_key=True, default=_uuid)
    learner_id = Column(String, ForeignKey("learners.id"), nullable=False)
    question_id = Column(String, ForeignKey("questions.id"), nullable=False)
    confidence_level = Column(Integer, nullable=False)  # 1-5 scale
    was_correct = Column(Integer, default=0)  # 0 or 1
    created_at = Column(DateTime, default=datetime.utcnow)
