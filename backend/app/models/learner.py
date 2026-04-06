"""
Learner profile ORM model.
"""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Integer, DateTime

from app.database import Base


def _uuid():
    return str(uuid.uuid4())


class Learner(Base):
    __tablename__ = "learners"

    id = Column(String, primary_key=True, default=_uuid)
    name = Column(String(200), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    grade = Column(String(20), default="")
    streak = Column(Integer, default=0)
    total_xp = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
