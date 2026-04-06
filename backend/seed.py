"""
UDAAN — Database Seed Script
Seeds the SQLite database with a sample learner, quizzes, questions,
quiz attempts, mistake records, confidence entries, and recommendations
so the full stack works end-to-end from the first load.

Usage:  python seed.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from datetime import datetime, timedelta
from app.database import engine, SessionLocal, Base
from app.models.learner import Learner
from app.models.quiz import Quiz, Question, Option, QuizAttempt
from app.models.confidence import ConfidenceEntry
from app.models.mistake import MistakeRecord
from app.models.recommendation import Recommendation

# ── Create all tables ────────────────────────────────────────────────
Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ── Check if already seeded ──────────────────────────────────────────
existing = db.query(Learner).filter(Learner.id == "learner-1").first()
if existing:
    print("⚠️  Database already seeded. Dropping and re-creating for a clean start...")
    db.close()
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

print("🌱 Seeding UDAAN database...\n")

# ── 1. Create Learner ───────────────────────────────────────────────
learner = Learner(
    id="learner-1",
    name="Learner",
    email="learner@udaan.dev",
    grade="College",
    streak=5,
    total_xp=420,
)
db.add(learner)
print("  ✓ Learner created: learner-1")

# ── 2. Create Quizzes with Questions and Options ────────────────────
QUIZ_DATA = [
    {
        "id": "quiz-aptitude",
        "title": "Aptitude Challenge",
        "subject": "aptitude",
        "topic": "Logical Reasoning",
        "difficulty": "medium",
        "questions": [
            {
                "id": "apt-1",
                "text": "A train running at 72 km/h crosses a pole in 15 seconds. What is the length of the train?",
                "explanation": "Speed = 72 km/h = 20 m/s. Distance = Speed × Time = 20 × 15 = 300 m.",
                "options": [
                    {"id": "a1", "text": "200 m", "is_correct": False},
                    {"id": "a2", "text": "250 m", "is_correct": False},
                    {"id": "a3", "text": "300 m", "is_correct": True},
                    {"id": "a4", "text": "350 m", "is_correct": False},
                ],
            },
            {
                "id": "apt-2",
                "text": "If the day after tomorrow is Wednesday, what day was it yesterday?",
                "explanation": "Day after tomorrow = Wednesday → Tomorrow = Tuesday → Today = Monday → Yesterday = Sunday.",
                "options": [
                    {"id": "b1", "text": "Sunday", "is_correct": True},
                    {"id": "b2", "text": "Saturday", "is_correct": False},
                    {"id": "b3", "text": "Monday", "is_correct": False},
                    {"id": "b4", "text": "Friday", "is_correct": False},
                ],
            },
            {
                "id": "apt-3",
                "text": "A is twice as good a workman as B. Together they finish a piece of work in 14 days. In how many days can A alone finish the work?",
                "explanation": "If A does 2 units/day and B does 1 unit/day, combined = 3/day. Total = 42. A alone = 21 days.",
                "options": [
                    {"id": "c1", "text": "18 days", "is_correct": False},
                    {"id": "c2", "text": "21 days", "is_correct": True},
                    {"id": "c3", "text": "24 days", "is_correct": False},
                    {"id": "c4", "text": "28 days", "is_correct": False},
                ],
            },
            {
                "id": "apt-4",
                "text": "What comes next in the series: 2, 6, 12, 20, 30, ?",
                "explanation": "Pattern is n × (n+1): 1×2=2, 2×3=6, ..., 6×7=42.",
                "options": [
                    {"id": "d1", "text": "40", "is_correct": False},
                    {"id": "d2", "text": "42", "is_correct": True},
                    {"id": "d3", "text": "44", "is_correct": False},
                    {"id": "d4", "text": "36", "is_correct": False},
                ],
            },
            {
                "id": "apt-5",
                "text": "In a mixture of 60 litres, the ratio of milk to water is 2:1. How much water must be added to make the ratio 1:2?",
                "explanation": "Milk = 40L, Water = 20L. For 1:2 ratio, water = 80L. Add 60L.",
                "options": [
                    {"id": "e1", "text": "40 litres", "is_correct": False},
                    {"id": "e2", "text": "50 litres", "is_correct": False},
                    {"id": "e3", "text": "60 litres", "is_correct": True},
                    {"id": "e4", "text": "30 litres", "is_correct": False},
                ],
            },
        ],
    },
    {
        "id": "quiz-coding",
        "title": "Coding Concepts",
        "subject": "coding",
        "topic": "Programming & DSA",
        "difficulty": "medium",
        "questions": [
            {
                "id": "cod-1",
                "text": "What is the time complexity of binary search on a sorted array of n elements?",
                "explanation": "Binary search halves the search space each step → O(log n).",
                "options": [
                    {"id": "f1", "text": "O(n)", "is_correct": False},
                    {"id": "f2", "text": "O(log n)", "is_correct": True},
                    {"id": "f3", "text": "O(n log n)", "is_correct": False},
                    {"id": "f4", "text": "O(1)", "is_correct": False},
                ],
            },
            {
                "id": "cod-2",
                "text": "Which data structure uses LIFO (Last In, First Out) principle?",
                "explanation": "A Stack follows LIFO — last element pushed is first popped.",
                "options": [
                    {"id": "g1", "text": "Queue", "is_correct": False},
                    {"id": "g2", "text": "Stack", "is_correct": True},
                    {"id": "g3", "text": "Linked List", "is_correct": False},
                    {"id": "g4", "text": "Tree", "is_correct": False},
                ],
            },
            {
                "id": "cod-3",
                "text": "What will be the output?\n\nlet x = [1, 2, 3];\nlet y = x;\ny.push(4);\nconsole.log(x.length);",
                "explanation": "Arrays are reference types. y = x shares the same array. x.length = 4.",
                "options": [
                    {"id": "h1", "text": "3", "is_correct": False},
                    {"id": "h2", "text": "4", "is_correct": True},
                    {"id": "h3", "text": "undefined", "is_correct": False},
                    {"id": "h4", "text": "Error", "is_correct": False},
                ],
            },
            {
                "id": "cod-4",
                "text": "Which sorting algorithm has the best worst-case time complexity?",
                "explanation": "Merge Sort guarantees O(n log n) in all cases.",
                "options": [
                    {"id": "i1", "text": "Quick Sort", "is_correct": False},
                    {"id": "i2", "text": "Bubble Sort", "is_correct": False},
                    {"id": "i3", "text": "Merge Sort", "is_correct": True},
                    {"id": "i4", "text": "Selection Sort", "is_correct": False},
                ],
            },
            {
                "id": "cod-5",
                "text": "What does the 'this' keyword refer to inside an arrow function in JavaScript?",
                "explanation": "Arrow functions inherit 'this' from the enclosing lexical scope.",
                "options": [
                    {"id": "j1", "text": "The function itself", "is_correct": False},
                    {"id": "j2", "text": "The global object", "is_correct": False},
                    {"id": "j3", "text": "The enclosing lexical context", "is_correct": True},
                    {"id": "j4", "text": "undefined", "is_correct": False},
                ],
            },
        ],
    },
    {
        "id": "quiz-mathematics",
        "title": "Mathematics Mastery",
        "subject": "mathematics",
        "topic": "Calculus & Algebra",
        "difficulty": "medium",
        "questions": [
            {
                "id": "mat-1",
                "text": "What is the derivative of x³ + 3x² - 5x + 2?",
                "explanation": "Apply power rule to each term: 3x² + 6x - 5.",
                "options": [
                    {"id": "k1", "text": "3x² + 6x - 5", "is_correct": True},
                    {"id": "k2", "text": "3x² + 3x - 5", "is_correct": False},
                    {"id": "k3", "text": "x² + 6x - 5", "is_correct": False},
                    {"id": "k4", "text": "3x² + 6x + 2", "is_correct": False},
                ],
            },
            {
                "id": "mat-2",
                "text": "If sin(θ) = 3/5, what is cos(θ) for θ in the first quadrant?",
                "explanation": "sin²θ + cos²θ = 1 → cos²θ = 16/25 → cosθ = 4/5.",
                "options": [
                    {"id": "l1", "text": "3/5", "is_correct": False},
                    {"id": "l2", "text": "4/5", "is_correct": True},
                    {"id": "l3", "text": "5/3", "is_correct": False},
                    {"id": "l4", "text": "4/3", "is_correct": False},
                ],
            },
            {
                "id": "mat-3",
                "text": "What is the integral of 2x dx?",
                "explanation": "∫2x dx = x² + C.",
                "options": [
                    {"id": "m1", "text": "x² + C", "is_correct": True},
                    {"id": "m2", "text": "2x² + C", "is_correct": False},
                    {"id": "m3", "text": "x + C", "is_correct": False},
                    {"id": "m4", "text": "2x + C", "is_correct": False},
                ],
            },
            {
                "id": "mat-4",
                "text": "What is the sum of the first 20 terms of the arithmetic series 3, 7, 11, 15, ...?",
                "explanation": "a=3, d=4, n=20. S = 10 × [6 + 76] = 820.",
                "options": [
                    {"id": "n1", "text": "780", "is_correct": False},
                    {"id": "n2", "text": "820", "is_correct": True},
                    {"id": "n3", "text": "860", "is_correct": False},
                    {"id": "n4", "text": "720", "is_correct": False},
                ],
            },
            {
                "id": "mat-5",
                "text": "What are the roots of the equation x² - 5x + 6 = 0?",
                "explanation": "Factor: (x-2)(x-3) = 0 → x = 2 or x = 3.",
                "options": [
                    {"id": "o1", "text": "x = 1, x = 6", "is_correct": False},
                    {"id": "o2", "text": "x = 2, x = 3", "is_correct": True},
                    {"id": "o3", "text": "x = -2, x = -3", "is_correct": False},
                    {"id": "o4", "text": "x = 5, x = 1", "is_correct": False},
                ],
            },
        ],
    },
    {
        "id": "quiz-placement",
        "title": "Placement Prep",
        "subject": "placement",
        "topic": "Core CS & Interviews",
        "difficulty": "medium",
        "questions": [
            {
                "id": "plc-1",
                "text": "What is the difference between a process and a thread?",
                "explanation": "Threads share memory; processes don't.",
                "options": [
                    {"id": "p1", "text": "Threads share memory space; processes don't", "is_correct": True},
                    {"id": "p2", "text": "Processes are faster than threads", "is_correct": False},
                    {"id": "p3", "text": "Threads cannot communicate with each other", "is_correct": False},
                    {"id": "p4", "text": "There is no difference", "is_correct": False},
                ],
            },
            {
                "id": "plc-2",
                "text": "Which of the following is NOT a pillar of Object-Oriented Programming?",
                "explanation": "The 4 pillars are Encapsulation, Abstraction, Inheritance, Polymorphism. Compilation is not one.",
                "options": [
                    {"id": "q1", "text": "Encapsulation", "is_correct": False},
                    {"id": "q2", "text": "Compilation", "is_correct": True},
                    {"id": "q3", "text": "Inheritance", "is_correct": False},
                    {"id": "q4", "text": "Polymorphism", "is_correct": False},
                ],
            },
            {
                "id": "plc-3",
                "text": "What is the output of: SELECT COUNT(*) FROM employees WHERE salary > 50000 AND department = 'Engineering';",
                "explanation": "COUNT(*) returns number of rows matching both WHERE conditions.",
                "options": [
                    {"id": "r1", "text": "All employees with salary > 50000", "is_correct": False},
                    {"id": "r2", "text": "Number of engineering employees earning > 50000", "is_correct": True},
                    {"id": "r3", "text": "Sum of salaries in engineering", "is_correct": False},
                    {"id": "r4", "text": "Error — invalid syntax", "is_correct": False},
                ],
            },
            {
                "id": "plc-4",
                "text": "In networking, which layer of the OSI model does TCP operate at?",
                "explanation": "TCP operates at Layer 4 — the Transport Layer.",
                "options": [
                    {"id": "s1", "text": "Network Layer", "is_correct": False},
                    {"id": "s2", "text": "Transport Layer", "is_correct": True},
                    {"id": "s3", "text": "Application Layer", "is_correct": False},
                    {"id": "s4", "text": "Data Link Layer", "is_correct": False},
                ],
            },
            {
                "id": "plc-5",
                "text": "What is the worst-case time complexity of searching in a hash table?",
                "explanation": "Worst case all keys collide → linear search → O(n).",
                "options": [
                    {"id": "t1", "text": "O(1)", "is_correct": False},
                    {"id": "t2", "text": "O(log n)", "is_correct": False},
                    {"id": "t3", "text": "O(n)", "is_correct": True},
                    {"id": "t4", "text": "O(n²)", "is_correct": False},
                ],
            },
        ],
    },
]

for quiz_data in QUIZ_DATA:
    quiz = Quiz(
        id=quiz_data["id"],
        title=quiz_data["title"],
        subject=quiz_data["subject"],
        topic=quiz_data["topic"],
        difficulty=quiz_data["difficulty"],
    )
    db.add(quiz)

    for i, q_data in enumerate(quiz_data["questions"]):
        question = Question(
            id=q_data["id"],
            quiz_id=quiz_data["id"],
            text=q_data["text"],
            explanation=q_data["explanation"],
            order=i,
        )
        db.add(question)

        for opt_data in q_data["options"]:
            option = Option(
                id=opt_data["id"],
                question_id=q_data["id"],
                text=opt_data["text"],
                is_correct=opt_data["is_correct"],
            )
            db.add(option)

    print(f"  ✓ Quiz seeded: {quiz_data['title']} ({len(quiz_data['questions'])} questions)")

db.flush()

# ── 3. Create Demo Quiz Attempts ─────────────────────────────────────
print("\n  📊 Creating demo quiz attempts...")
now = datetime.utcnow()
attempts = [
    {"id": "att-1", "quiz_id": "quiz-aptitude",    "score": 3, "total": 5, "days_ago": 1},
    {"id": "att-2", "quiz_id": "quiz-coding",       "score": 4, "total": 5, "days_ago": 2},
    {"id": "att-3", "quiz_id": "quiz-mathematics",   "score": 2, "total": 5, "days_ago": 3},
    {"id": "att-4", "quiz_id": "quiz-placement",     "score": 3, "total": 5, "days_ago": 4},
    {"id": "att-5", "quiz_id": "quiz-aptitude",      "score": 4, "total": 5, "days_ago": 5},
    {"id": "att-6", "quiz_id": "quiz-mathematics",   "score": 3, "total": 5, "days_ago": 6},
]
for ad in attempts:
    attempt = QuizAttempt(
        id=ad["id"],
        quiz_id=ad["quiz_id"],
        learner_id="learner-1",
        score=ad["score"],
        total=ad["total"],
        started_at=now - timedelta(days=ad["days_ago"]),
        finished_at=now - timedelta(days=ad["days_ago"]) + timedelta(minutes=15),
    )
    db.add(attempt)
print(f"  ✓ {len(attempts)} quiz attempts created")

# ── 4. Create Demo Mistake Records ──────────────────────────────────
print("  ❌ Creating demo mistake records...")
mistakes = [
    {"id": "mis-1", "q": "mat-1", "opt": "k2", "type": "careless",       "topic": "Derivatives",         "hrs": 2},
    {"id": "mis-2", "q": "cod-5", "opt": "j2", "type": "conceptual",     "topic": "JS Closures",         "hrs": 3},
    {"id": "mis-3", "q": "plc-4", "opt": "s1", "type": "knowledge_gap",  "topic": "OSI Model",           "hrs": 5},
    {"id": "mis-4", "q": "apt-1", "opt": "a2", "type": "careless",       "topic": "Speed-Distance",      "hrs": 8},
    {"id": "mis-5", "q": "mat-2", "opt": "l1", "type": "conceptual",     "topic": "Trig Identities",     "hrs": 10},
    {"id": "mis-6", "q": "cod-3", "opt": "h1", "type": "conceptual",     "topic": "Reference vs Value",  "hrs": 14},
    {"id": "mis-7", "q": "plc-5", "opt": "t1", "type": "knowledge_gap",  "topic": "Hash Tables",         "hrs": 18},
    {"id": "mis-8", "q": "mat-2", "opt": "l3", "type": "conceptual",     "topic": "Trig Identities",     "hrs": 24},
    {"id": "mis-9", "q": "apt-3", "opt": "c1", "type": "careless",       "topic": "Work & Time",         "hrs": 30},
]
for md in mistakes:
    rec = MistakeRecord(
        id=md["id"],
        learner_id="learner-1",
        question_id=md["q"],
        selected_option_id=md["opt"],
        mistake_type=md["type"],
        topic=md["topic"],
        notes="",
        created_at=now - timedelta(hours=md["hrs"]),
    )
    db.add(rec)
print(f"  ✓ {len(mistakes)} mistake records created")

# ── 5. Create Demo Confidence Entries ────────────────────────────────
print("  📈 Creating demo confidence entries...")
conf_entries = [
    # Wrong answers (overconfident → conceptual gaps)
    {"q": "mat-1", "level": 4, "correct": 0},
    {"q": "cod-5", "level": 5, "correct": 0},
    {"q": "plc-4", "level": 2, "correct": 0},
    {"q": "apt-1", "level": 3, "correct": 0},
    {"q": "mat-2", "level": 5, "correct": 0},
    # Correct answers
    {"q": "cod-1", "level": 4, "correct": 1},
    {"q": "apt-2", "level": 5, "correct": 1},
    {"q": "cod-2", "level": 4, "correct": 1},
    {"q": "mat-3", "level": 3, "correct": 1},
    {"q": "plc-1", "level": 4, "correct": 1},
    {"q": "apt-4", "level": 2, "correct": 1},
    {"q": "plc-2", "level": 3, "correct": 1},
]
for i, cd in enumerate(conf_entries):
    entry = ConfidenceEntry(
        learner_id="learner-1",
        question_id=cd["q"],
        confidence_level=cd["level"],
        was_correct=cd["correct"],
        created_at=now - timedelta(hours=i * 2),
    )
    db.add(entry)
print(f"  ✓ {len(conf_entries)} confidence entries created")

# ── 6. Create Demo Recommendations ──────────────────────────────────
print("  🎯 Creating demo recommendations...")
recs = [
    {"id": "rec-1", "topic": "Trig Identities",          "priority": 1.0,
     "reason": "You answered 3 trigonometry questions with high confidence but got them wrong — this indicates a conceptual gap."},
    {"id": "rec-2", "topic": "Reference vs Value Types",  "priority": 0.9,
     "reason": "You confused how arrays and objects are passed in JavaScript — this caused wrong answers even when confident."},
    {"id": "rec-3", "topic": "Work & Time Problems",      "priority": 0.7,
     "reason": "You understand the concept but made arithmetic errors under pressure."},
    {"id": "rec-4", "topic": "Hash Table Internals",      "priority": 0.6,
     "reason": "You had low confidence on hash table questions and couldn't recall collision resolution strategies."},
]
for rd in recs:
    rec = Recommendation(
        id=rd["id"],
        learner_id="learner-1",
        topic=rd["topic"],
        resource_type="practice",
        priority=rd["priority"],
        reason=rd["reason"],
    )
    db.add(rec)
print(f"  ✓ {len(recs)} recommendations created")

# ── Commit everything ────────────────────────────────────────────────
db.commit()
db.close()

total_q = sum(len(qd["questions"]) for qd in QUIZ_DATA)
total_o = total_q * 4
print(f"\n🎉 Seed complete! Created:")
print(f"   • 1 learner (learner-1)")
print(f"   • {len(QUIZ_DATA)} quizzes")
print(f"   • {total_q} questions, {total_o} options")
print(f"   • {len(attempts)} quiz attempts")
print(f"   • {len(mistakes)} mistake records")
print(f"   • {len(conf_entries)} confidence entries")
print(f"   • {len(recs)} recommendations")
print(f"\n🚀 You can now start the backend with: uvicorn app.main:app --reload")
