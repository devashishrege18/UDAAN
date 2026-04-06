"""
Recommendation Engine — API routes for personalized learning recommendations.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.recommendation import RecommendationCreate, RecommendationOut, RecommendationBundle
from app.services.recommendation_engine import RecommendationEngineService

router = APIRouter()


@router.post("/", response_model=RecommendationOut, status_code=201)
async def create_recommendation(payload: RecommendationCreate, db: Session = Depends(get_db)):
    """Manually create a recommendation for a learner."""
    service = RecommendationEngineService(db)
    return service.create(payload)


@router.get("/learner/{learner_id}", response_model=RecommendationBundle)
async def get_recommendations(learner_id: str, db: Session = Depends(get_db)):
    """Get active (uncompleted) recommendations for a learner."""
    service = RecommendationEngineService(db)
    return service.get_bundle(learner_id)


@router.post("/learner/{learner_id}/generate", response_model=RecommendationBundle)
async def generate_recommendations(learner_id: str, db: Session = Depends(get_db)):
    """Auto-generate recommendations based on mistake patterns and history."""
    service = RecommendationEngineService(db)
    return service.generate(learner_id)


@router.patch("/{recommendation_id}/complete", response_model=RecommendationOut)
async def mark_completed(recommendation_id: str, db: Session = Depends(get_db)):
    """Mark a recommendation as completed."""
    service = RecommendationEngineService(db)
    return service.mark_completed(recommendation_id)
