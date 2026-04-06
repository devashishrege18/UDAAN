"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { quizAPI, mistakesAPI, confidenceAPI, memoryAPI } from "@/lib/api";
import { DEFAULT_LEARNER_ID, SUBJECT_META } from "@/lib/constants";
import { LEARNING_GOALS, QUESTIONS } from "@/lib/mockData";
import "./quiz.css";

/* ── Step definitions (visual indicator) ─────────────────────── */
const STEPS = [
  { label: "Choose Goal" },
  { label: "Answer" },
  { label: "Confidence" },
  { label: "Diagnosis" },
];

const CONFIDENCE_LEVELS = [
  { id: "high", emoji: "😎", label: "High", color: "var(--color-success)", numeric: 5 },
  { id: "medium", emoji: "🤔", label: "Medium", color: "var(--color-warning)", numeric: 3 },
  { id: "low", emoji: "😟", label: "Low", color: "var(--color-error)", numeric: 1 },
];

/* ── Diagnosis UI Map — maps backend labels to frontend styling ── */
const DIAGNOSIS_UI = {
  // Backend label → frontend display
  conceptual_confusion: {
    type: "conceptual", cssClass: "diagnosis-conceptual",
    icon: "🔴", label: "Conceptual Confusion", tag: "Needs attention",
    confidenceReading: "You felt confident, but the answer was incorrect — this suggests a gap in understanding the core concept.",
    explanation: "When confidence is high but the answer is wrong, it typically means you've internalized an incorrect mental model. The underlying concept needs to be revisited.",
    confPercent: 90,
  },
  careless_mistake: {
    type: "careless", cssClass: "diagnosis-careless",
    icon: "🟡", label: "Careless Mistake", tag: "Almost there",
    confidenceReading: "You had some idea but weren't fully certain — and the answer slipped through the cracks.",
    explanation: "Partial confidence with a wrong answer usually means you understand the topic at a surface level but missed a detail. Slow down and double-check.",
    confPercent: 55,
  },
  recall_issue: {
    type: "recall", cssClass: "diagnosis-recall",
    icon: "🔵", label: "Recall Issue", tag: "Revise this topic",
    confidenceReading: "You weren't confident, and the answer confirms this — the concept hasn't been fully learned yet.",
    explanation: "Low confidence paired with a wrong answer means this topic is in its early learning stage. Use spaced repetition to strengthen recall.",
    confPercent: 20,
  },
  low_confidence_gap: {
    type: "lowconf", cssClass: "diagnosis-lowconf",
    icon: "🟣", label: "Low Confidence", tag: "Believe in yourself",
    confidenceReading: "You got it right, but you didn't believe you would — your knowledge is ahead of your self-trust.",
    explanation: "This is a confidence gap, not a knowledge gap. You knew the answer but doubted yourself. Practice under timed conditions to build self-trust.",
    confPercent: 25,
  },
  reinforcement_needed: {
    type: "mastered", cssClass: "diagnosis-mastered",
    icon: "🟢", label: "Good Understanding", tag: "Solid",
    confidenceReading: "You were moderately sure and got it right — you're on the right track.",
    explanation: "You understand this topic but may not feel fully confident yet. A few more practice problems will cement this knowledge.",
    confPercent: 65,
  },
  no_issue: {
    type: "mastered", cssClass: "diagnosis-mastered",
    icon: "✅", label: "Mastered", tag: "Nailed it",
    confidenceReading: "High confidence + correct answer — you truly understand this concept.",
    explanation: "This is the goal state! You knew it and you knew that you knew it. Move on to harder variants or adjacent topics.",
    confPercent: 95,
  },
};

/* ── Local fallback diagnosis (used if backend is unreachable) ── */
function getLocalDiagnosis(isCorrect, confidence) {
  if (isCorrect) {
    if (confidence === "high") return DIAGNOSIS_UI.no_issue;
    if (confidence === "medium") return DIAGNOSIS_UI.reinforcement_needed;
    return DIAGNOSIS_UI.low_confidence_gap;
  }
  if (confidence === "high") return DIAGNOSIS_UI.conceptual_confusion;
  if (confidence === "medium") return DIAGNOSIS_UI.careless_mistake;
  return DIAGNOSIS_UI.recall_issue;
}

/* ═══════════════════════════════════════════════════════════════
   Quiz Page Component — Connected to Live Backend
   ═══════════════════════════════════════════════════════════════ */
export default function QuizPage() {
  // ── State ──────────────────────────────────────────────────
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [answers, setAnswers] = useState([]);
  const [quizDone, setQuizDone] = useState(false);
  const [expandedReview, setExpandedReview] = useState(null);
  const [currentDiagnosis, setCurrentDiagnosis] = useState(null);

  // ── Backend state ─────────────────────────────────────────
  const [backendQuiz, setBackendQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [diagnosing, setDiagnosing] = useState(false);
  const [error, setError] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);
  const answerStartTime = useRef(Date.now());

  const currentQ = questions[questionIndex];

  // ── Fetch quiz from backend on goal select ────────────────
  const fetchQuiz = useCallback(async (goalId) => {
    setLoading(true);
    setError(null);
    setUsingMockData(false);

    try {
      // Find quiz by subject
      const quizList = await quizAPI.list({ subject: goalId });

      if (quizList && quizList.length > 0) {
        // Get full quiz with questions
        const fullQuiz = await quizAPI.get(quizList[0].id);
        setBackendQuiz(fullQuiz);

        // Transform backend questions to match frontend format
        const transformed = fullQuiz.questions
          .sort((a, b) => a.order - b.order)
          .map((q) => ({
            id: q.id,
            text: q.text,
            explanation: {
              correctOption: q.options.find((o) => o.is_correct)?.text || "",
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

      // Fallback: use mock data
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
      setShowResult(false);
      setCurrentDiagnosis(null);
      answerStartTime.current = Date.now();

      fetchQuiz(goal.id);
    },
    [fetchQuiz]
  );

  const handleOptionSelect = useCallback(
    (optionId) => {
      if (showResult) return;
      setSelectedOption(optionId);
      setShowResult(true);

      // Short delay then move to confidence step
      setTimeout(() => {
        setCurrentStep(2);
      }, 1200);
    },
    [showResult]
  );

  const handleConfidence = useCallback(
    async (level) => {
      const option = currentQ.options.find((o) => o.id === selectedOption);
      const isCorrect = option?.isCorrect || false;
      const responseTime = (Date.now() - answerStartTime.current) / 1000;

      setDiagnosing(true);
      let diagnosis;

      try {
        // Call backend classification API
        const classResult = await mistakesAPI.classify({
          is_correct: isCorrect,
          confidence: level,
          response_time_seconds: responseTime,
          question_id: currentQ.id,
          topic: selectedGoal?.label || "",
        });

        // Map backend label to frontend UI
        diagnosis = DIAGNOSIS_UI[classResult.label] || getLocalDiagnosis(isCorrect, level);

        // Merge backend suggestion into diagnosis
        if (classResult.suggestion) {
          diagnosis = {
            ...diagnosis,
            explanation: classResult.suggestion,
          };
        }

        // ── Store signals to backend (fire & forget) ──────
        const numericConf = CONFIDENCE_LEVELS.find((c) => c.id === level)?.numeric || 3;

        // Record confidence
        confidenceAPI.record({
          learner_id: DEFAULT_LEARNER_ID,
          question_id: currentQ.id,
          confidence_level: numericConf,
          was_correct: isCorrect ? 1 : 0,
        }).catch(() => {});

        // Record mistake to DB if wrong
        if (!isCorrect) {
          mistakesAPI.record({
            learner_id: DEFAULT_LEARNER_ID,
            question_id: currentQ.id,
            selected_option_id: selectedOption,
            mistake_type: classResult.label === "conceptual_confusion" ? "conceptual"
              : classResult.label === "careless_mistake" ? "careless"
              : classResult.label === "recall_issue" ? "knowledge_gap"
              : "misread",
            topic: selectedGoal?.label || "",
            notes: classResult.rule_matched || "",
          }).catch(() => {});
        }

        // Store to vector memory (fire & forget)
        memoryAPI.storeMistake({
          learner_id: DEFAULT_LEARNER_ID,
          question_id: currentQ.id,
          topic: selectedGoal?.label || "",
          classification_label: classResult.label,
          confidence: level,
          is_correct: isCorrect,
          response_time_seconds: responseTime,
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
        diagnosis = getLocalDiagnosis(isCorrect, level);
      }

      setDiagnosing(false);

      const answer = {
        questionId: currentQ.id,
        selectedId: selectedOption,
        isCorrect,
        confidence: level,
        question: currentQ,
        diagnosis,
      };

      setAnswers((prev) => [...prev, answer]);
      setCurrentDiagnosis(diagnosis);
      setCurrentStep(3);
    },
    [currentQ, selectedOption, selectedGoal]
  );

  const handleDiagnosisContinue = useCallback(() => {
    if (questionIndex < questions.length - 1) {
      setQuestionIndex((i) => i + 1);
      setSelectedOption(null);
      setShowResult(false);
      setCurrentDiagnosis(null);
      setCurrentStep(1);
      answerStartTime.current = Date.now();
    } else {
      setQuizDone(true);
      setCurrentStep(4);

      // Submit quiz results to backend (fire & forget)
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
    setShowResult(false);
    setAnswers([]);
    setQuizDone(false);
    setExpandedReview(null);
    setCurrentDiagnosis(null);
    setBackendQuiz(null);
    setQuestions([]);
    setUsingMockData(false);
  }, []);

  const handleRetry = useCallback(() => {
    setCurrentStep(1);
    setQuestionIndex(0);
    setSelectedOption(null);
    setShowResult(false);
    setAnswers([]);
    setQuizDone(false);
    setExpandedReview(null);
    setCurrentDiagnosis(null);
    answerStartTime.current = Date.now();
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

  return (
    <>
      <Navbar />

      <main className="quiz-page">
        <div className="quiz-page-inner">

          {/* ── Step Indicator (4 steps) ────────────────────── */}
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

          {/* ═══ STEP 1: Question Card ═══ */}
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
                <span style={{
                  fontSize: "0.78rem", fontWeight: 600,
                  padding: "0.3rem 0.8rem", borderRadius: "var(--radius-full)",
                  background: selectedGoal?.lightBg, color: selectedGoal?.color,
                }}>
                  {selectedGoal?.label}
                </span>
              </div>

              <div className="question-progress-track">
                <div
                  className="question-progress-fill"
                  style={{
                    width: `${((questionIndex + (showResult ? 1 : 0)) / questions.length) * 100}%`,
                    background: selectedGoal?.gradient,
                  }}
                />
              </div>

              <div className="question-card">
                <div className="question-text">{currentQ.text}</div>
                <div className="option-grid">
                  {currentQ.options.map((option, i) => {
                    const letters = ["A", "B", "C", "D"];
                    let className = "option-btn";
                    if (showResult) {
                      if (option.isCorrect) className += " option-correct";
                      else if (option.id === selectedOption && !option.isCorrect)
                        className += " option-wrong";
                    } else if (option.id === selectedOption) {
                      className += " option-selected";
                    }
                    return (
                      <button
                        key={option.id}
                        className={className}
                        onClick={() => handleOptionSelect(option.id)}
                        disabled={showResult}
                        style={showResult ? { cursor: "default" } : {}}
                      >
                        <span className="option-letter">{letters[i]}</span>
                        <span>{option.text}</span>
                      </button>
                    );
                  })}
                </div>

                {showResult && currentQ.explanation && (
                  <div className="explanation-reveal">
                    <h5>
                      💡 {selectedOption && currentQ.options.find(o => o.id === selectedOption)?.isCorrect
                        ? "Correct!" : "Not quite"}
                    </h5>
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
              </div>
            </div>
          )}

          {/* ═══ STEP 2: Confidence Input ═══ */}
          {currentStep === 2 && (
            <div className="confidence-stage" key={`conf-${questionIndex}`}>
              <div className="confidence-card">
                <div className="confidence-title">How confident do you feel?</div>
                <div className="confidence-subtitle">
                  Rate your certainty for the answer you just gave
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
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ═══ STEP 3: Diagnosis Output ═══ */}
          {currentStep === 3 && diagnosing && (
            <div className="quiz-loading">
              <div className="quiz-loading-spinner" />
              <p>Analyzing your answer...</p>
            </div>
          )}

          {currentStep === 3 && !diagnosing && currentDiagnosis && (
            <div className="diagnosis-stage" key={`diag-${questionIndex}`}>
              <div className={`diagnosis-card ${currentDiagnosis.cssClass}`}>

                {/* Header — Icon + Type */}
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

                {/* Body — Confidence + Explanation */}
                <div className="diagnosis-body">

                  {/* Confidence interpretation */}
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

                  {/* Explanation */}
                  <div className="diagnosis-section">
                    <div className="diagnosis-section-label">What this means</div>
                    <div className="diagnosis-explanation">
                      {currentDiagnosis.explanation}
                    </div>
                  </div>
                </div>

                {/* Continue button */}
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

                {/* Per-question review with diagnosis tags */}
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
                          <div className="review-q-conf">
                            Confidence: <span style={{
                              color: a.confidence === "high" ? "var(--color-success)"
                                : a.confidence === "medium" ? "var(--color-warning)"
                                : "var(--color-error)",
                              fontWeight: 600,
                            }}>
                              {a.confidence}
                            </span>
                          </div>
                          {/* Diagnosis tag */}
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
