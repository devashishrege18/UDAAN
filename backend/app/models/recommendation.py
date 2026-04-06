"""
Recommendation ORM model.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Float, DateTime, ForeignKey

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class Recommendation(Base):
    __tablename__ = "recommendations"

    id = Column(String, primary_key=True, default=_uuid)
    learner_id = Column(String, ForeignKey("learners.id"), nullable=False)
    topic = Column(String(200), nullable=False)
    resource_type = Column(String(50), default="quiz")  # quiz | video | article | practice
    resource_url = Column(Text, default="")
    priority = Column(Float, default=0.5)  # 0.0-1.0, higher = more urgent
    reason = Column(Text, default="")
    is_completed = Column(String(10), default="false")
    created_at = Column(DateTime, default=datetime.utcnow)
