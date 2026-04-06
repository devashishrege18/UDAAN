"""
Learner History Service — tracks performance over time.
"""
from sqlalchemy.orm import Session
from collections import Counter

from app.models.quiz import Quiz, QuizAttempt
from app.models.learner import Learner


class LearnerHistoryService:
    def __init__(self, db: Session):
        self.db = db

    def get_overview(self, learner_id: str) -> dict:
        learner = self.db.query(Learner).filter(Learner.id == learner_id).first()
        attempts = (
            self.db.query(QuizAttempt)
            .filter(QuizAttempt.learner_id == learner_id)
            .order_by(QuizAttempt.started_at.desc())
            .all()
        )

        total_quizzes = len(attempts)
        total_questions = sum(a.total for a in attempts)
        total_correct = sum(a.score for a in attempts)
        overall_accuracy = round((total_correct / total_questions) * 100, 1) if total_questions else 0

        # Build history entries
        history = []
        topic_scores = {}
        for attempt in attempts:
            quiz = self.db.query(Quiz).filter(Quiz.id == attempt.quiz_id).first()
            if quiz:
                pct = round((attempt.score / attempt.total) * 100, 1) if attempt.total else 0
                history.append({
                    "quiz_id": quiz.id,
                    "quiz_title": quiz.title,
                    "subject": quiz.subject,
                    "topic": quiz.topic,
                    "score": attempt.score,
                    "total": attempt.total,
                    "percentage": pct,
                    "date": attempt.started_at,
                })
                topic_scores.setdefault(quiz.topic, []).append(pct)

        # Strongest / weakest topics
        topic_avgs = {t: sum(s) / len(s) for t, s in topic_scores.items()} if topic_scores else {}
        strongest = max(topic_avgs, key=topic_avgs.get) if topic_avgs else "N/A"
        weakest = min(topic_avgs, key=topic_avgs.get) if topic_avgs else "N/A"

        # Trend (last 5 vs previous 5)
        trend = "stable"
        if len(attempts) >= 10:
            recent_avg = sum(a.score / a.total for a in attempts[:5]) / 5
            prev_avg = sum(a.score / a.total for a in attempts[5:10]) / 5
            if recent_avg > prev_avg + 0.05:
                trend = "improving"
            elif recent_avg < prev_avg - 0.05:
                trend = "declining"

        return {
            "learner_id": learner_id,
            "total_quizzes": total_quizzes,
            "total_questions": total_questions,
            "overall_accuracy": overall_accuracy,
            "current_streak": learner.streak if learner else 0,
            "best_streak": learner.streak if learner else 0,  # TODO: track separately
            "total_xp": learner.total_xp if learner else 0,
            "strongest_topic": strongest,
            "weakest_topic": weakest,
            "recent_trend": trend,
            "history": history,
        }

    def get_recent(self, learner_id: str, limit: int = 10) -> list[dict]:
        overview = self.get_overview(learner_id)
        return overview["history"][:limit]

    def get_topic_stats(self, learner_id: str, topic: str) -> dict:
        attempts = (
            self.db.query(QuizAttempt)
            .join(Quiz, Quiz.id == QuizAttempt.quiz_id)
            .filter(QuizAttempt.learner_id == learner_id, Quiz.topic == topic)
            .all()
        )
        total = len(attempts)
        if total == 0:
            return {"topic": topic, "attempts": 0, "avg_score": 0, "best_score": 0}

        percentages = [
            round((a.score / a.total) * 100, 1) if a.total else 0 for a in attempts
        ]
        return {
            "topic": topic,
            "attempts": total,
            "avg_score": round(sum(percentages) / total, 1),
            "best_score": max(percentages),
        }

    def get_streak(self, learner_id: str) -> dict:
        learner = self.db.query(Learner).filter(Learner.id == learner_id).first()
        return {
            "learner_id": learner_id,
            "current_streak": learner.streak if learner else 0,
            "total_xp": learner.total_xp if learner else 0,
        }
