"""
Learner request / response schemas.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime


class LearnerCreate(BaseModel):
    name: str
    email: str
    grade: str = ""


class LearnerUpdate(BaseModel):
    name: Optional[str] = None
    grade: Optional[str] = None


class LearnerOut(BaseModel):
    id: str
    name: str
    email: str
    grade: str
    streak: int
    total_xp: int
    created_at: datetime

    class Config:
        from_attributes = True
