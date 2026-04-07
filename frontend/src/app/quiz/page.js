"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { quizAPI, mistakesAPI, confidenceAPI, memoryAPI } from "@/lib/api";
import { DEFAULT_LEARNER_ID, SUBJECT_META } from "@/lib/constants";
import { LEARNING_GOALS, QUESTIONS } from "@/lib/mockData";
import "./quiz.css";

/* ── Step definitions ─────────────────────────────────────────── */
const STEPS = [
  { label: "Choose Goal" },
  { label: "Answer" },
  { label: "Confidence" },
  { label: "Evaluate" },
  { label: "Diagnosis" },
];

const CONFIDENCE_LEVELS = [
  { id: "high", emoji: "😎", label: "High", desc: "I'm sure this is right", color: "var(--color-success)", numeric: 5 },
  { id: "medium", emoji: "🤔", label: "Medium", desc: "Somewhat certain", color: "var(--color-warning)", numeric: 3 },
  { id: "low", emoji: "😟", label: "Low", desc: "I'm guessing", color: "var(--color-error)", numeric: 1 },
];

/* ── Diagnosis UI Map ─────────────────────────────────────────── */
const DIAGNOSIS_UI = {
  conceptual_confusion: {
    type: "conceptual", cssClass: "diagnosis-conceptual",
    icon: "🔴", label: "Conceptual Misunderstanding", tag: "Needs attention",
    confidenceReading: "You felt confident, but the answer was incorrect — this suggests a gap in understanding the core concept.",
    explanation: "When confidence is high but the answer is wrong, it typically means you've internalized an incorrect mental model. The underlying concept needs to be revisited.",
    confPercent: 90,
  },
  careless_mistake: {
    type: "careless", cssClass: "diagnosis-careless",
    icon: "⚡", label: "Careless Mistake", tag: "Almost there",
    confidenceReading: "You answered quickly and got it wrong — slow down and read the question fully.",
    explanation: "A fast, incorrect answer usually means you understand the topic but missed a detail. Slow down and double-check.",
    confPercent: 55,
  },
  recall_issue: {
    type: "recall", cssClass: "diagnosis-recall",
    icon: "🔵", label: "Recall Issue", tag: "Revise this topic",
    confidenceReading: "You took a long time but still got it wrong — the concept hasn't stuck yet.",
    explanation: "Spending time but still getting it wrong means this topic is in its early learning stage. Use spaced repetition to strengthen recall.",
    confPercent: 20,
  },
  low_confidence_gap: {
    type: "lowconf", cssClass: "diagnosis-lowconf",
    icon: "🟣", label: "Low Confidence Gap", tag: "Believe in yourself",
    confidenceReading: "You weren't confident, and the answer was wrong — this topic needs focused study.",
    explanation: "Low confidence with a wrong answer means the concept needs deliberate study. Use flashcards and spaced repetition.",
    confPercent: 25,
  },
  reinforcement_needed: {
    type: "mastered", cssClass: "diagnosis-mastered",
    icon: "🟢", label: "Reinforcement Needed", tag: "Almost solid",
    confidenceReading: "You got it right but doubted yourself — your knowledge is ahead of your self-trust.",
    explanation: "This is a confidence gap, not a knowledge gap. Practice under timed conditions to build self-trust.",
    confPercent: 65,
  },
  no_issue: {
    type: "mastered", cssClass: "diagnosis-mastered",
    icon: "✅", label: "Mastered", tag: "Nailed it",
    confidenceReading: "High confidence + correct answer — you truly understand this concept.",
    explanation: "This is the goal state! You knew it and you knew that you knew it. Move on to harder variants.",
    confPercent: 95,
  },
};

/* ── Reasoning quality UI for subjective answers ──────────────── */
const REASONING_UI = {
  strong: { label: "Strong Reasoning", icon: "🌟", color: "#059669", bg: "rgba(16,185,129,0.08)" },
  partial: { label: "Partial Reasoning", icon: "🔶", color: "#d97706", bg: "rgba(245,158,11,0.08)" },
  weak: { label: "Weak Reasoning", icon: "⚠️", color: "#dc2626", bg: "rgba(239,68,68,0.08)" },
  off_topic: { label: "Off Topic", icon: "❌", color: "#991b1b", bg: "rgba(239,68,68,0.12)" },
};

/* ── Time-based Confidence ─────────────────────────────────────── */
const TIME_CONFIDENCE_LEVELS = {
  high: { id: "high", emoji: "⚡", label: "Fast & Confident", color: "#059669" },
  medium: { id: "medium", emoji: "🤔", label: "Moderate Pace", color: "#d97706" },
  low: { id: "low", emoji: "🐢", label: "Slow & Uncertain", color: "#dc2626" },
};

function getTimeConfidence(seconds) {
  if (seconds < 10) return "high";
  if (seconds <= 25) return "medium";
  return "low";
}

/* ── Celebrity Profiles ───────────────────────────────────────── */
const CELEBRITY_PROFILES = [
  {
    name: "Jeff Bezos", emoji: "🚀", trait: "Decisive Risk-Taker",
    desc: "Makes fast, high-conviction decisions. Believes in 'disagree and commit.'",
    pattern: { speed: "fast", confidence: "high", accuracy: "high" },
    gradient: "linear-gradient(135deg, #f59e0b, #d97706)",
    quote: "If you decide that you're going to do only the things you know are going to work, you're going to leave a lot of opportunity on the table.",
  },
  {
    name: "Elon Musk", emoji: "⚡", trait: "First-Principles Thinker",
    desc: "Tackles problems from the ground up. High confidence, loves hard challenges.",
    pattern: { speed: "fast", confidence: "high", accuracy: "medium" },
    gradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
    quote: "When something is important enough, you do it even if the odds are not in your favor.",
  },
  {
    name: "Sundar Pichai", emoji: "🧘", trait: "Calm Strategist",
    desc: "Thoughtful, methodical, balances speed with precision. Rarely rushes.",
    pattern: { speed: "medium", confidence: "medium", accuracy: "high" },
    gradient: "linear-gradient(135deg, #10b981, #059669)",
    quote: "A person who is happy is not because everything is right in his life. He is happy because his attitude towards everything in his life is right.",
  },
  {
    name: "Ratan Tata", emoji: "🕊️", trait: "Patient Visionary",
    desc: "Takes time to think deeply. Low ego, high wisdom. Plays the long game.",
    pattern: { speed: "slow", confidence: "medium", accuracy: "high" },
    gradient: "linear-gradient(135deg, #8b5cf6, #6d28d9)",
    quote: "Take the stones people throw at you, and use them to build a monument.",
  },
  {
    name: "Oprah Winfrey", emoji: "✨", trait: "Intuitive Leader",
    desc: "Trusts gut instinct, high emotional intelligence. Confident under pressure.",
    pattern: { speed: "medium", confidence: "high", accuracy: "medium" },
    gradient: "linear-gradient(135deg, #ec4899, #be185d)",
    quote: "The biggest adventure you can take is to live the life of your dreams.",
  },
];

function matchCelebrity(answers) {
  if (!answers || answers.length === 0) return CELEBRITY_PROFILES[2];
  const avgTime = answers.reduce((s, a) => s + a.responseTime, 0) / answers.length;
  const accuracy = answers.filter((a) => a.isCorrect).length / answers.length;
  const confMap = { high: 3, medium: 2, low: 1 };
  const avgConf = answers.reduce((s, a) => s + (confMap[a.confidence] || 2), 0) / answers.length;
  const speed = avgTime < 12 ? "fast" : avgTime <= 25 ? "medium" : "slow";
  const confLevel = avgConf >= 2.5 ? "high" : avgConf >= 1.5 ? "medium" : "low";
  const accLevel = accuracy >= 0.7 ? "high" : accuracy >= 0.4 ? "medium" : "low";
  let bestMatch = CELEBRITY_PROFILES[0];
  let bestScore = -1;
  for (const celeb of CELEBRITY_PROFILES) {
    let score = 0;
    if (celeb.pattern.speed === speed) score += 3;
    if (celeb.pattern.confidence === confLevel) score += 2;
    if (celeb.pattern.accuracy === accLevel) score += 2;
    if (score > bestScore) { bestScore = score; bestMatch = celeb; }
  }
  return bestMatch;
}

const QUIZ_TIME_LIMIT = 300; // 5 minutes

/* ── Local fallback diagnosis ─────────────────────────────────── */
function getLocalDiagnosis(isCorrect, confidence, responseTime) {
  if (isCorrect) {
    if (confidence === "high") return DIAGNOSIS_UI.no_issue;
    if (confidence === "medium") return DIAGNOSIS_UI.reinforcement_needed;
    return DIAGNOSIS_UI.reinforcement_needed;
  }
  // Priority: confidence-based first, then speed-based
  if (confidence === "high") return DIAGNOSIS_UI.conceptual_confusion;
  if (confidence === "low") return DIAGNOSIS_UI.low_confidence_gap;
  // Medium confidence + wrong → check speed
  if (responseTime < 10) return DIAGNOSIS_UI.careless_mistake;
  if (responseTime > 30) return DIAGNOSIS_UI.recall_issue;
  return DIAGNOSIS_UI.careless_mistake;
}

/* ═══════════════════════════════════════════════════════════════
   Quiz Page — Redesigned: Confidence BEFORE Evaluation
   ═══════════════════════════════════════════════════════════════ */
export default function QuizPage() {
  // ── State ──────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [subjectiveAnswer, setSubjectiveAnswer] = useState("");
  const [selectedConfidence, setSelectedConfidence] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [quizDone, setQuizDone] = useState(false);
  const [expandedReview, setExpandedReview] = useState(null);
  const [currentDiagnosis, setCurrentDiagnosis] = useState(null);
  const [currentEvaluation, setCurrentEvaluation] = useState(null);

  // ── Backend state ─────────────────────────────────────────
  const [backendQuiz, setBackendQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [error, setError] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);
  const answerStartTime = useRef(Date.now());
  const [responseTime, setResponseTime] = useState(0);

  // ── Timer & celebrity state ───────────────────────────────
  const [timeRemaining, setTimeRemaining] = useState(QUIZ_TIME_LIMIT);
  const [quizTimerActive, setQuizTimerActive] = useState(false);
  const [showCelebrityMatch, setShowCelebrityMatch] = useState(false);
  const [matchedCelebrity, setMatchedCelebrity] = useState(null);

  const currentQ = questions[questionIndex];
  const isSubjective = currentQ?.type === "subjective";

  // ── Answers ref for timer auto-submit ─────────────────────
  const answersRef = useRef(answers);
  useEffect(() => { answersRef.current = answers; }, [answers]);

  // ── Countdown timer ──────────────────────────────────────────
  useEffect(() => {
    if (!quizTimerActive || quizDone) return;
    if (timeRemaining <= 0) {
      setQuizDone(true);
      setCurrentStep(5);
      setQuizTimerActive(false);
      setMatchedCelebrity(matchCelebrity(answersRef.current));
      return;
    }
    const id = setInterval(() => {
      setTimeRemaining((t) => {
        if (t <= 1) { clearInterval(id); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [quizTimerActive, timeRemaining, quizDone]);

  // ── Fetch quiz from backend ───────────────────────────────
  const fetchQuiz = useCallback(async (goalId) => {
    setLoading(true);
    setError(null);
    setUsingMockData(false);

    try {
      const quizList = await quizAPI.list({ subject: goalId });

      if (quizList && quizList.length > 0) {
        const fullQuiz = await quizAPI.get(quizList[0].id);
        setBackendQuiz(fullQuiz);

        const transformed = fullQuiz.questions
          .sort((a, b) => a.order - b.order)
          .map((q) => ({
            id: q.id,
            type: q.question_type || "mcq",
            text: q.text,
            correctAnswer: q.correct_answer || "",
            explanation: {
              correctOption: q.options.find((o) => o.is_correct)?.text || q.correct_answer || "",
              explanation: q.explanation || "",
              steps: [],
              tip: "",
            },
            options: q.options.map((o) => ({
              id: o.id,
              text: o.text,
              isCorrect: o.is_correct,
            })),
          }));

        setQuestions(transformed);
      } else {
        throw new Error("No quizzes found for this subject");
      }
    } catch (err) {
      console.warn("Backend unavailable, using mock data:", err.message);
      setUsingMockData(true);
      const mockQuestions = QUESTIONS[goalId] || [];
      setQuestions(mockQuestions);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Handlers ───────────────────────────────────────────────

  const handleGoalSelect = useCallback(
    (goal) => {
      setSelectedGoal(goal);
      setCurrentStep(1);
      setQuestionIndex(0);
      setAnswers([]);
      setQuizDone(false);
      setSelectedOption(null);
      setSubjectiveAnswer("");
      setSelectedConfidence(null);
      setCurrentDiagnosis(null);
      setCurrentEvaluation(null);
      answerStartTime.current = Date.now();
      setTimeRemaining(QUIZ_TIME_LIMIT);
      setQuizTimerActive(true);
      setShowCelebrityMatch(false);
      setMatchedCelebrity(null);
      fetchQuiz(goal.id);
    },
    [fetchQuiz]
  );

  /* Step 1 → Step 2: Student selects answer, then clicks "Rate Confidence" */
  const handleProceedToConfidence = useCallback(() => {
    // Validate that an answer was provided
    if (isSubjective && subjectiveAnswer.trim() === "") return;
    if (!isSubjective && selectedOption === null) return;
    setCurrentStep(2);
  }, [isSubjective, subjectiveAnswer, selectedOption]);

  /* Step 2 → Step 3: Student picks confidence, triggers evaluation */
  const handleConfidence = useCallback(
    async (level) => {
      setSelectedConfidence(level);

      // Record response time — total deliberation (answer + confidence selection)
      const elapsed = (Date.now() - answerStartTime.current) / 1000;
      setResponseTime(elapsed);
      const timeConf = getTimeConfidence(elapsed);

      // Evaluate correctness
      let isCorrect;
      if (isSubjective) {
        // Case-insensitive exact match (trimmed)
        const studentAns = subjectiveAnswer.trim().toLowerCase();
        const correctAns = (currentQ.correctAnswer || "").trim().toLowerCase();
        isCorrect = studentAns === correctAns || correctAns.includes(studentAns) || studentAns.includes(correctAns);
      } else {
        const option = currentQ.options.find((o) => o.id === selectedOption);
        isCorrect = option?.isCorrect || false;
      }

      setCurrentEvaluation({ isCorrect });
      setDiagnosing(true);
      setCurrentStep(3);

      let diagnosis;
      let reasoningQuality = null;

      try {
        const classResult = await mistakesAPI.classify({
          is_correct: isCorrect,
          confidence: level,
          response_time_seconds: elapsed,
          question_id: currentQ.id,
          topic: selectedGoal?.label || "",
          question_type: isSubjective ? "subjective" : "mcq",
          student_answer: isSubjective ? subjectiveAnswer : undefined,
        });

        diagnosis = DIAGNOSIS_UI[classResult.label] || getLocalDiagnosis(isCorrect, level, elapsed);

        if (classResult.suggestion) {
          diagnosis = { ...diagnosis, explanation: classResult.suggestion };
        }

        reasoningQuality = classResult.reasoning_quality || null;

        // ── Store signals to backend (fire & forget) ──────
        const numericConf = CONFIDENCE_LEVELS.find((c) => c.id === level)?.numeric || 3;

        confidenceAPI.record({
          learner_id: DEFAULT_LEARNER_ID,
          question_id: currentQ.id,
          confidence_level: numericConf,
          was_correct: isCorrect ? 1 : 0,
        }).catch(() => {});

        if (!isCorrect) {
          mistakesAPI.record({
            learner_id: DEFAULT_LEARNER_ID,
            question_id: currentQ.id,
            selected_option_id: isSubjective ? "subjective" : selectedOption,
            mistake_type: classResult.label === "conceptual_confusion" ? "conceptual"
              : classResult.label === "careless_mistake" ? "careless"
              : classResult.label === "recall_issue" ? "knowledge_gap"
              : "misread",
            topic: selectedGoal?.label || "",
            notes: classResult.rule_matched || "",
          }).catch(() => {});
        }

        memoryAPI.storeMistake({
          learner_id: DEFAULT_LEARNER_ID,
          question_id: currentQ.id,
          topic: selectedGoal?.label || "",
          classification_label: classResult.label,
          confidence: level,
          is_correct: isCorrect,
          response_time_seconds: elapsed,
        }).catch(() => {});

        memoryAPI.storeConfidence({
          learner_id: DEFAULT_LEARNER_ID,
          question_id: currentQ.id,
          topic: selectedGoal?.label || "",
          confidence: level,
          is_correct: isCorrect,
        }).catch(() => {});

      } catch (err) {
        console.warn("Classification API unavailable, using local diagnosis:", err.message);
        diagnosis = getLocalDiagnosis(isCorrect, level, elapsed);
      }

      setDiagnosing(false);

      const answer = {
        questionId: currentQ.id,
        selectedId: isSubjective ? "subjective" : selectedOption,
        subjectiveAnswer: isSubjective ? subjectiveAnswer : null,
        isCorrect,
        confidence: level,
        timeConfidence: timeConf,
        responseTime: elapsed,
        question: currentQ,
        diagnosis,
        reasoningQuality,
        isSubjective,
      };

      setAnswers((prev) => [...prev, answer]);
      setCurrentDiagnosis(diagnosis);
    },
    [currentQ, selectedOption, selectedGoal, subjectiveAnswer, isSubjective]
  );

  const handleDiagnosisContinue = useCallback(() => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
      setSubjectiveAnswer("");
      setSelectedConfidence(null);
      setCurrentDiagnosis(null);
      setCurrentEvaluation(null);
      setCurrentStep(1);
      answerStartTime.current = Date.now();
    } else {
      setQuizDone(true);
      setCurrentStep(5);
      setQuizTimerActive(false);
      setMatchedCelebrity(matchCelebrity(answers));

      if (backendQuiz && !usingMockData) {
        quizAPI.submit(backendQuiz.id, {
          learner_id: DEFAULT_LEARNER_ID,
          answers: answers.map((a) => ({
            question_id: a.questionId,
            selected_option_id: a.selectedId,
            confidence_level: CONFIDENCE_LEVELS.find((c) => c.id === a.confidence)?.numeric || 3,
          })),
        }).catch(() => {});
      }
    }
  }, [questionIndex, questions.length, backendQuiz, usingMockData, answers]);

  const handleRestart = useCallback(() => {
    setCurrentStep(0);
    setSelectedGoal(null);
    setQuestionIndex(0);
    setSelectedOption(null);
    setSubjectiveAnswer("");
    setSelectedConfidence(null);
    setAnswers([]);
    setQuizDone(false);
    setExpandedReview(null);
    setCurrentDiagnosis(null);
    setCurrentEvaluation(null);
    setBackendQuiz(null);
    setQuestions([]);
    setUsingMockData(false);
    setTimeRemaining(QUIZ_TIME_LIMIT);
    setQuizTimerActive(false);
    setShowCelebrityMatch(false);
    setMatchedCelebrity(null);
  }, []);

  const handleRetry = useCallback(() => {
    setCurrentStep(1);
    setQuestionIndex(0);
    setSelectedOption(null);
    setSubjectiveAnswer("");
    setSelectedConfidence(null);
    setAnswers([]);
    setQuizDone(false);
    setExpandedReview(null);
    setCurrentDiagnosis(null);
    setCurrentEvaluation(null);
    answerStartTime.current = Date.now();
    setTimeRemaining(QUIZ_TIME_LIMIT);
    setQuizTimerActive(true);
    setShowCelebrityMatch(false);
    setMatchedCelebrity(null);
  }, []);

  // ── Derived ────────────────────────────────────────────────
  const score = answers.filter((a) => a.isCorrect).length;
  const total = answers.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  const getStepState = (idx) => {
    if (quizDone) return "done";
    if (idx < currentStep) return "done";
    if (idx === currentStep) return "active";
    return "inactive";
  };

  const hasValidAnswer = isSubjective
    ? subjectiveAnswer.trim().length > 0
    : selectedOption !== null;

  return (
    <>
      <Navbar />

      <main className="quiz-page">
        <div className="quiz-page-inner">

          {/* ── Step Indicator (5 steps) ────────────────────── */}
          {!quizDone && (
            <div className="quiz-steps">
              {STEPS.map((step, i) => (
                <div key={i} className="quiz-step">
                  <div className="quiz-step-wrap">
                    <div
                      className={`quiz-step-dot ${getStepState(i)}`}
                      style={
                        getStepState(i) === "active" && selectedGoal
                          ? { background: selectedGoal.gradient }
                          : getStepState(i) === "active"
                            ? { background: "linear-gradient(135deg, #7c3aed, #a78bfa)" }
                            : {}
                      }
                    >
                      {getStepState(i) === "done" ? "✓" : i + 1}
                    </div>
                    <span className={`quiz-step-label ${getStepState(i)}`}>
                      {step.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className={`quiz-step-line ${getStepState(i) === "done" ? "done" : "inactive"}`}
                      style={{ margin: "0 0.25rem", marginBottom: "1.2rem" }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Quiz Timer Bar ────────────────────────────── */}
          {quizTimerActive && !quizDone && currentStep >= 1 && (
            <div className={`quiz-timer-bar ${timeRemaining <= 30 ? "timer-critical" : timeRemaining <= 60 ? "timer-warning" : ""}`}>
              <div className="timer-icon">⏱️</div>
              <div className="timer-track">
                <div
                  className="timer-fill"
                  style={{ width: `${(timeRemaining / QUIZ_TIME_LIMIT) * 100}%` }}
                />
              </div>
              <div className="timer-display">
                {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}
              </div>
            </div>
          )}

          {/* ═══ STEP 0: Learning Goal Selection ═══ */}
          {currentStep === 0 && (
            <div style={{ animation: "slideUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) forwards" }}>
              <h1 className="quiz-page-title">Choose your learning goal</h1>
              <p className="quiz-page-sub">
                Pick a track and we&#39;ll serve questions tailored for you
              </p>
              <div className="goal-grid">
                {LEARNING_GOALS.map((goal) => (
                  <button
                    key={goal.id}
                    className="goal-card"
                    onClick={() => handleGoalSelect(goal)}
                  >
                    <div
                      style={{
                        position: "absolute", top: 0, left: 0, right: 0, height: "4px",
                        background: goal.gradient,
                        borderRadius: "var(--radius-xl) var(--radius-xl) 0 0",
                        opacity: 0, transition: "opacity 0.3s ease",
                      }}
                      className="goal-card-bar"
                    />
                    <span className="goal-icon">{goal.icon}</span>
                    <div className="goal-label">{goal.label}</div>
                    <div className="goal-desc">{goal.description}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ═══ LOADING STATE ═══ */}
          {loading && currentStep === 1 && (
            <div className="quiz-loading">
              <div className="quiz-loading-spinner" />
              <p>Loading questions from backend...</p>
            </div>
          )}

          {/* ═══ STEP 1: Question Card — NO correct/wrong reveal ═══ */}
          {currentStep === 1 && !loading && currentQ && (
            <div className="question-stage" key={`q-${questionIndex}`}>
              {usingMockData && (
                <div style={{
                  padding: "0.5rem 1rem", borderRadius: "var(--radius-md)",
                  background: "rgba(245, 158, 11, 0.08)", color: "#d97706",
                  fontSize: "0.75rem", fontWeight: 600, marginBottom: "0.75rem",
                  textAlign: "center",
                }}>
                  ⚠️ Backend unavailable — using offline question bank
                </div>
              )}
              <div className="question-header">
                <span className="question-counter">
                  Question {questionIndex + 1}{" "}
                  <span style={{ color: "var(--color-text-muted)" }}>/ {questions.length}</span>
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  {isSubjective && (
                    <span className="question-type-badge subjective-badge">✍️ Short Answer</span>
                  )}
                  <span style={{
                    fontSize: "0.78rem", fontWeight: 600,
                    padding: "0.3rem 0.8rem", borderRadius: "var(--radius-full)",
                    background: selectedGoal?.lightBg, color: selectedGoal?.color,
                  }}>
                    {selectedGoal?.label}
                  </span>
                </div>
              </div>

              <div className="question-progress-track">
                <div
                  className="question-progress-fill"
                  style={{
                    width: `${((questionIndex) / questions.length) * 100}%`,
                    background: selectedGoal?.gradient,
                  }}
                />
              </div>

              <div className="question-card">
                <div className="question-text">{currentQ.text}</div>

                {/* MCQ Options — selection only, no green/red */}
                {!isSubjective && (
                  <div className="option-grid">
                    {currentQ.options.map((option, i) => {
                      const letters = ["A", "B", "C", "D"];
                      let className = "option-btn";
                      if (option.id === selectedOption) {
                        className += " option-selected";
                      }
                      return (
                        <button
                          key={option.id}
                          className={className}
                          onClick={() => setSelectedOption(option.id)}
                        >
                          <span className="option-letter">{letters[i]}</span>
                          <span>{option.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Subjective Input */}
                {isSubjective && (
                  <div className="subjective-input-wrap">
                    <textarea
                      className="subjective-textarea"
                      placeholder="Type your answer here..."
                      value={subjectiveAnswer}
                      onChange={(e) => setSubjectiveAnswer(e.target.value)}
                      rows={4}
                    />
                    <div className="subjective-hint">
                      💡 Write a clear, concise answer. Quality of reasoning matters.
                    </div>
                  </div>
                )}
              </div>

              {/* Proceed to Confidence button */}
              <button
                className="proceed-confidence-btn"
                onClick={handleProceedToConfidence}
                disabled={!hasValidAnswer}
                style={{
                  background: hasValidAnswer
                    ? (selectedGoal?.gradient || "linear-gradient(135deg, #7c3aed, #a78bfa)")
                    : "var(--color-bg-elevated)",
                  color: hasValidAnswer ? "#fff" : "var(--color-text-muted)",
                  cursor: hasValidAnswer ? "pointer" : "not-allowed",
                }}
              >
                Rate Your Confidence
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* ═══ STEP 2: Confidence Input (PRE-evaluation) ═══ */}
          {currentStep === 2 && (
            <div className="confidence-stage" key={`conf-${questionIndex}`}>
              <div className="confidence-card">
                <div className="confidence-pre-label">
                  🎯 Before we check your answer...
                </div>
                <div className="confidence-title">How confident are you?</div>
                <div className="confidence-subtitle">
                  Be honest — this helps us understand your learning, not judge you
                </div>
                <div className="confidence-options">
                  {CONFIDENCE_LEVELS.map((level) => (
                    <button
                      key={level.id}
                      className={`confidence-btn conf-${level.id}`}
                      onClick={() => handleConfidence(level.id)}
                    >
                      <span className="confidence-emoji">{level.emoji}</span>
                      <span className="confidence-label">{level.label}</span>
                      <span className="confidence-desc">{level.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══ STEP 3: Evaluation + Diagnosis (combined) ═══ */}
          {currentStep === 3 && diagnosing && (
            <div className="quiz-loading">
              <div className="quiz-loading-spinner" />
              <p>Evaluating your answer...</p>
            </div>
          )}

          {currentStep === 3 && !diagnosing && currentDiagnosis && currentEvaluation && (
            <div className="evaluation-stage" key={`eval-${questionIndex}`}>

              {/* Correctness Reveal */}
              <div className={`eval-result-banner ${currentEvaluation.isCorrect ? "eval-correct" : "eval-wrong"}`}>
                <div className="eval-result-icon">
                  {currentEvaluation.isCorrect ? "✅" : "❌"}
                </div>
                <div className="eval-result-text">
                  <div className="eval-result-title">
                    {currentEvaluation.isCorrect ? "Correct!" : "Incorrect"}
                  </div>
                  <div className="eval-result-sub">
                    {currentEvaluation.isCorrect
                      ? "Great job on this one!"
                      : `The correct answer is: ${currentQ.explanation?.correctOption || ""}`}
                  </div>
                </div>
                <div className="eval-meta-pills">
                  <span className="eval-meta-pill">
                    ⏱️ {responseTime.toFixed(1)}s
                  </span>
                  <span className="eval-meta-pill" title="Your self-rated confidence">
                    🎯 Self: {selectedConfidence}
                  </span>
                  <span className="eval-meta-pill eval-time-conf" title="Based on response time" style={{
                    background: TIME_CONFIDENCE_LEVELS[getTimeConfidence(responseTime)]?.color + "14",
                    color: TIME_CONFIDENCE_LEVELS[getTimeConfidence(responseTime)]?.color,
                  }}>
                    {TIME_CONFIDENCE_LEVELS[getTimeConfidence(responseTime)]?.emoji}{" "}
                    Time: {getTimeConfidence(responseTime)}
                  </span>
                </div>
              </div>

              {/* Student's answer display for subjective */}
              {isSubjective && (
                <div className="eval-subjective-answer">
                  <div className="eval-section-label">Your Answer</div>
                  <div className="eval-student-answer">{subjectiveAnswer}</div>
                  {/* Reasoning quality badge */}
                  {answers[answers.length - 1]?.reasoningQuality && (
                    <div
                      className="reasoning-quality-badge"
                      style={{
                        background: REASONING_UI[answers[answers.length - 1].reasoningQuality]?.bg,
                        color: REASONING_UI[answers[answers.length - 1].reasoningQuality]?.color,
                      }}
                    >
                      {REASONING_UI[answers[answers.length - 1].reasoningQuality]?.icon}{" "}
                      {REASONING_UI[answers[answers.length - 1].reasoningQuality]?.label}
                    </div>
                  )}
                </div>
              )}

              {/* MCQ option reveal */}
              {!isSubjective && (
                <div className="eval-options-reveal">
                  {currentQ.options.map((option, i) => {
                    const letters = ["A", "B", "C", "D"];
                    let cls = "option-btn eval-option";
                    if (option.isCorrect) cls += " option-correct";
                    else if (option.id === selectedOption && !option.isCorrect) cls += " option-wrong";
                    return (
                      <div key={option.id} className={cls} style={{ cursor: "default" }}>
                        <span className="option-letter">{letters[i]}</span>
                        <span>{option.text}</span>
                        {option.isCorrect && <span className="eval-check">✓</span>}
                        {option.id === selectedOption && !option.isCorrect && <span className="eval-cross">✗</span>}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Explanation */}
              {currentQ.explanation && (
                <div className="explanation-reveal">
                  <h5>💡 Explanation</h5>
                  <p>{currentQ.explanation.explanation}</p>
                  {currentQ.explanation.steps && currentQ.explanation.steps.length > 0 && (
                    <ol className="explanation-steps">
                      {currentQ.explanation.steps.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  )}
                  {currentQ.explanation.tip && (
                    <div className="explanation-tip">💡 {currentQ.explanation.tip}</div>
                  )}
                </div>
              )}

              {/* Diagnosis Card */}
              <div className={`diagnosis-card ${currentDiagnosis.cssClass}`} style={{ marginTop: "1.25rem" }}>
                <div className="diagnosis-header">
                  <div className="diagnosis-icon-ring">
                    {currentDiagnosis.icon}
                  </div>
                  <div className="diagnosis-type-label">
                    {currentDiagnosis.label}
                  </div>
                  <span className="diagnosis-type-tag">
                    {currentDiagnosis.tag}
                  </span>
                </div>

                <div className="diagnosis-body">
                  <div className="diagnosis-section">
                    <div className="diagnosis-section-label">Confidence Reading</div>
                    <div className="diagnosis-section-content">
                      {currentDiagnosis.confidenceReading}
                    </div>
                    <div className="diagnosis-confidence-bar">
                      <div className="diagnosis-conf-track">
                        <div
                          className="diagnosis-conf-fill"
                          style={{ width: `${currentDiagnosis.confPercent}%` }}
                        />
                      </div>
                      <span className="diagnosis-conf-label">
                        {currentDiagnosis.confPercent}%
                      </span>
                    </div>
                  </div>

                  <div className="diagnosis-section">
                    <div className="diagnosis-section-label">What this means</div>
                    <div className="diagnosis-explanation">
                      {currentDiagnosis.explanation}
                    </div>
                  </div>
                </div>

                <button
                  className="diagnosis-continue-btn"
                  onClick={handleDiagnosisContinue}
                >
                  {questionIndex < questions.length - 1 ? "Next Question" : "See Results"}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* ═══ RESULTS ═══ */}
          {quizDone && (
            <div className="results-stage">
              <div className="results-card">
                <div
                  className="results-score-ring"
                  style={{
                    background: percentage >= 70
                      ? "rgba(16, 185, 129, 0.08)"
                      : percentage >= 40
                        ? "rgba(245, 158, 11, 0.08)"
                        : "rgba(239, 68, 68, 0.08)",
                    border: `4px solid ${percentage >= 70 ? "var(--color-success)" : percentage >= 40 ? "var(--color-warning)" : "var(--color-error)"}`,
                  }}
                >
                  <div>
                    <div
                      className="results-score-number"
                      style={{
                        color: percentage >= 70 ? "var(--color-success)"
                          : percentage >= 40 ? "var(--color-warning)"
                          : "var(--color-error)",
                      }}
                    >
                      {score}/{total}
                    </div>
                    <div className="results-score-label">{percentage}% correct</div>
                  </div>
                </div>

                <div className="results-message">
                  {percentage >= 80 ? "Outstanding! 🎉" : percentage >= 60 ? "Good work! 💪" : percentage >= 40 ? "Getting there! 📈" : "Keep practicing! 🌱"}
                </div>
                <div className="results-sub">
                  {percentage >= 80
                    ? "You've mastered this topic. Keep the momentum going!"
                    : percentage >= 60
                      ? "Solid understanding with room to grow. Review your mistakes below."
                      : percentage >= 40
                        ? "You're building a foundation. Focus on the concepts you missed."
                        : "Every expert was once a beginner. Review the explanations and try again."}
                </div>

                {/* ── Time & Dual Confidence Summary ──────── */}
                <div className="results-time-stats">
                  <div className="time-stat-item">
                    <span className="time-stat-icon">⏱️</span>
                    <span className="time-stat-label">Total Time</span>
                    <span className="time-stat-value">
                      {Math.floor((QUIZ_TIME_LIMIT - timeRemaining) / 60)}m {(QUIZ_TIME_LIMIT - timeRemaining) % 60}s
                    </span>
                  </div>
                  <div className="time-stat-item">
                    <span className="time-stat-icon">⚡</span>
                    <span className="time-stat-label">Avg / Question</span>
                    <span className="time-stat-value">
                      {total > 0 ? (answers.reduce((s, a) => s + a.responseTime, 0) / total).toFixed(1) : 0}s
                    </span>
                  </div>
                  <div className="time-stat-item">
                    <span className="time-stat-icon">🎯</span>
                    <span className="time-stat-label">Self vs Time Match</span>
                    <span className="time-stat-value">
                      {total > 0 ? Math.round(answers.filter((a) => a.confidence === a.timeConfidence).length / total * 100) : 0}%
                    </span>
                  </div>
                </div>

                <div className="results-actions">
                  <button className="results-btn results-btn-primary" onClick={handleRetry}>
                    Try Again
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M1 4v6h6M23 20v-6h-6" />
                      <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15" />
                    </svg>
                  </button>
                  <button className="results-btn results-btn-ghost" onClick={handleRestart}>
                    Change Topic
                  </button>
                </div>

                {/* ── Celebrity Comparison ──────────────── */}
                <div className="celebrity-section">
                  <button
                    className="celebrity-toggle-btn"
                    onClick={() => setShowCelebrityMatch(!showCelebrityMatch)}
                  >
                    <span>🌟 Compare With Visionaries</span>
                    <svg
                      width="16" height="16" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
                      style={{ transform: showCelebrityMatch ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s ease" }}
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </button>

                  {showCelebrityMatch && matchedCelebrity && (
                    <div className="celebrity-match-reveal">
                      <div className="celebrity-match-label">Your Thinking Style Matches</div>

                      <div className="celebrity-matched-card" style={{ background: matchedCelebrity.gradient }}>
                        <div className="celebrity-avatar">{matchedCelebrity.emoji}</div>
                        <div className="celebrity-name">{matchedCelebrity.name}</div>
                        <div className="celebrity-trait">{matchedCelebrity.trait}</div>
                        <div className="celebrity-desc">{matchedCelebrity.desc}</div>
                        <div className="celebrity-quote">"{matchedCelebrity.quote}"</div>
                      </div>

                      <div className="celebrity-grid">
                        {CELEBRITY_PROFILES.filter((c) => c.name !== matchedCelebrity.name).map((celeb) => (
                          <div key={celeb.name} className="celebrity-mini-card">
                            <div className="celebrity-mini-avatar" style={{ background: celeb.gradient }}>
                              {celeb.emoji}
                            </div>
                            <div className="celebrity-mini-name">{celeb.name}</div>
                            <div className="celebrity-mini-trait">{celeb.trait}</div>
                          </div>
                        ))}
                      </div>

                      <div className="celebrity-disclaimer">
                        ✨ Fun comparison based on your answering patterns — speed, confidence & accuracy!
                      </div>
                    </div>
                  )}
                </div>

                {/* Per-question review */}
                <div className="review-list">
                  <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.75rem", color: "var(--color-text-secondary)" }}>
                    Question Breakdown
                  </h4>
                  {answers.map((a, i) => (
                    <div key={i}>
                      <div
                        className="review-item"
                        onClick={() => setExpandedReview(expandedReview === i ? null : i)}
                      >
                        <div className={`review-indicator ${a.isCorrect ? "correct" : "wrong"}`}>
                          {a.isCorrect ? "✓" : "✗"}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div className="review-q-text">
                            {a.question.text.length > 80
                              ? a.question.text.slice(0, 80) + "..."
                              : a.question.text}
                          </div>
                          <div className="review-q-meta">
                            <span className="review-q-conf" style={{
                              color: a.confidence === "high" ? "var(--color-success)"
                                : a.confidence === "medium" ? "var(--color-warning)"
                                : "var(--color-error)",
                            }}>
                              🎯 {a.confidence}
                            </span>
                            <span className="review-q-conf" style={{
                              color: TIME_CONFIDENCE_LEVELS[a.timeConfidence]?.color || "var(--color-text-muted)",
                            }}>
                              {TIME_CONFIDENCE_LEVELS[a.timeConfidence]?.emoji} {a.timeConfidence || "—"}
                            </span>
                            <span className="review-q-time">⏱️ {a.responseTime.toFixed(1)}s</span>
                            {a.isSubjective && <span className="review-q-type">✍️ Subjective</span>}
                          </div>
                          {a.diagnosis && (
                            <div
                              className="review-diagnosis-tag"
                              style={{
                                background: a.diagnosis.type === "conceptual" ? "rgba(239,68,68,0.1)"
                                  : a.diagnosis.type === "careless" ? "rgba(245,158,11,0.1)"
                                  : a.diagnosis.type === "recall" ? "rgba(59,130,246,0.1)"
                                  : a.diagnosis.type === "lowconf" ? "rgba(124,58,237,0.1)"
                                  : "rgba(16,185,129,0.1)",
                                color: a.diagnosis.type === "conceptual" ? "#dc2626"
                                  : a.diagnosis.type === "careless" ? "#d97706"
                                  : a.diagnosis.type === "recall" ? "#2563eb"
                                  : a.diagnosis.type === "lowconf" ? "#7c3aed"
                                  : "#059669",
                              }}
                            >
                              {a.diagnosis.icon} {a.diagnosis.label}
                            </div>
                          )}
                          {/* Reasoning quality in review */}
                          {a.reasoningQuality && REASONING_UI[a.reasoningQuality] && (
                            <div
                              className="review-diagnosis-tag"
                              style={{
                                background: REASONING_UI[a.reasoningQuality].bg,
                                color: REASONING_UI[a.reasoningQuality].color,
                                marginLeft: "0.25rem",
                              }}
                            >
                              {REASONING_UI[a.reasoningQuality].icon} {REASONING_UI[a.reasoningQuality].label}
                            </div>
                          )}
                        </div>
                      </div>

                      {expandedReview === i && a.question.explanation && (
                        <div className="explanation-reveal" style={{ marginTop: 0, marginBottom: "0.65rem", marginLeft: "2.5rem" }}>
                          <h5>💡 Explanation</h5>
                          <p>{a.question.explanation.explanation}</p>
                          {a.question.explanation.steps && a.question.explanation.steps.length > 0 && (
                            <ol className="explanation-steps">
                              {a.question.explanation.steps.map((step, j) => (
                                <li key={j}>{step}</li>
                              ))}
                            </ol>
                          )}
                          {a.isSubjective && a.subjectiveAnswer && (
                            <div className="eval-student-answer" style={{ marginTop: "0.75rem", fontSize: "0.82rem" }}>
                              <strong>Your answer:</strong> {a.subjectiveAnswer}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}
