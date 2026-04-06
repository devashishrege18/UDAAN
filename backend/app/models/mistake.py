"""
Mistake record ORM model.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, DateTime, ForeignKey

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class MistakeRecord(Base):
    __tablename__ = "mistake_records"

    id = Column(String, primary_key=True, default=_uuid)
    learner_id = Column(String, ForeignKey("learners.id"), nullable=False)
    question_id = Column(String, ForeignKey("questions.id"), nullable=False)
    selected_option_id = Column(String, ForeignKey("options.id"), nullable=False)
    mistake_type = Column(String(50), nullable=False)  # conceptual | careless | knowledge_gap | misread
    topic = Column(String(200), default="")
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
