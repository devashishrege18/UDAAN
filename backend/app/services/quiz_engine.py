"""
Quiz Engine Service — business logic for quiz CRUD and grading.
"""
from datetime import datetime
from sqlalchemy.orm import Session, subqueryload

from app.models.quiz import Quiz, Question, Option, QuizAttempt
from app.schemas.quiz import QuizCreate, QuizSubmission


class QuizEngineService:
    def __init__(self, db: Session):
        self.db = db

    def create_quiz(self, payload: QuizCreate) -> Quiz:
        quiz = Quiz(
            title=payload.title,
            subject=payload.subject,
            topic=payload.topic,
            difficulty=payload.difficulty,
        )
        self.db.add(quiz)

        for q_data in payload.questions:
            question = Question(
                quiz_id=quiz.id,
                text=q_data.text,
                question_type=q_data.question_type,
                correct_answer=q_data.correct_answer,
                explanation=q_data.explanation,
                order=q_data.order,
            )
            self.db.add(question)

            for o_data in q_data.options:
                option = Option(
                    question_id=question.id,
                    text=o_data.text,
                    is_correct=o_data.is_correct,
                )
                self.db.add(option)

        self.db.commit()
        self.db.refresh(quiz)
        return quiz

    def list_quizzes(self, subject=None, topic=None, difficulty=None) -> list[Quiz]:
        query = self.db.query(Quiz).options(subqueryload(Quiz.questions))
        if subject:
            query = query.filter(Quiz.subject == subject)
        if topic:
            query = query.filter(Quiz.topic == topic)
        if difficulty:
            query = query.filter(Quiz.difficulty == difficulty)
        quizzes = query.order_by(Quiz.created_at.desc()).all()

        # Attach question count for summary
        for q in quizzes:
            q.question_count = len(q.questions)
        return quizzes

    def get_quiz(self, quiz_id: str) -> Quiz | None:
        return (
            self.db.query(Quiz)
            .options(subqueryload(Quiz.questions).subqueryload(Question.options))
            .filter(Quiz.id == quiz_id)
            .first()
        )

    def grade_quiz(self, quiz_id: str, submission: QuizSubmission):
        quiz = self.get_quiz(quiz_id)
        if not quiz:
            return None

        score = 0
        total = len(submission.answers)

        for answer in submission.answers:
            option = self.db.query(Option).filter(Option.id == answer.selected_option_id).first()
            if option and option.is_correct:
                score += 1

        attempt = QuizAttempt(
            quiz_id=quiz_id,
            learner_id=submission.learner_id,
            score=score,
            total=total,
            finished_at=datetime.utcnow(),
        )
        self.db.add(attempt)
        self.db.commit()
        self.db.refresh(attempt)

        return {
            "id": attempt.id,
            "quiz_id": quiz_id,
            "learner_id": submission.learner_id,
            "score": score,
            "total": total,
            "percentage": round((score / total) * 100, 1) if total > 0 else 0,
            "started_at": attempt.started_at,
            "finished_at": attempt.finished_at,
        }

    def generate_quiz(self, topic: str, count: int, difficulty: str) -> Quiz:
        """
        Placeholder for AI-powered quiz generation.
        In production, integrate with an LLM to generate questions dynamically.
        """
        quiz = Quiz(
            title=f"Auto-generated: {topic}",
            subject="General",
            topic=topic,
            difficulty=difficulty,
        )
        self.db.add(quiz)
        self.db.commit()
        self.db.refresh(quiz)
        return quiz
