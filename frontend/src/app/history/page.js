"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { historyAPI, mistakesAPI, confidenceAPI } from "@/lib/api";
import { DEFAULT_LEARNER_ID, SUBJECT_META } from "@/lib/constants";
import {
  LEARNER_PROFILE as MOCK_PROFILE,
  MENTOR_INSIGHTS as MOCK_INSIGHTS,
  RECENT_MISTAKES as MOCK_MISTAKES,
  CONFIDENCE_TREND as MOCK_TREND,
  WEAK_TOPICS as MOCK_WEAK,
  IMPROVEMENT_PATH as MOCK_PATH,
} from "@/lib/mockData";
import "./dashboard.css";

/* ═══════════════════════════════════════════════════════════════
   Learner Dashboard — Connected to Live Backend
   ═══════════════════════════════════════════════════════════════ */

export default function HistoryPage() {
  const [expandedMistake, setExpandedMistake] = useState(null);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  // ── Live data state (initialized with mock for fallback) ──
  const [profile, setProfile] = useState(MOCK_PROFILE);
  const [recentMistakes, setRecentMistakes] = useState(MOCK_MISTAKES);
  const [confidenceTrend, setConfidenceTrend] = useState(MOCK_TREND);
  const [weakTopics, setWeakTopics] = useState(MOCK_WEAK);
  const [improvementPath, setImprovementPath] = useState(MOCK_PATH);
  const [insights, setInsights] = useState(MOCK_INSIGHTS);

  // ── Fetch data from backend ─────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        const [overview, mistakesList, analysis, confEntries] = await Promise.all([
          historyAPI.getOverview(DEFAULT_LEARNER_ID),
          mistakesAPI.getByLearner(DEFAULT_LEARNER_ID, 10),
          mistakesAPI.getAnalysis(DEFAULT_LEARNER_ID),
          confidenceAPI.getByLearner(DEFAULT_LEARNER_ID),
        ]);

        if (cancelled) return;

        // ── Build profile from backend ──────────────────
        setProfile({
          name: "Learner",
          streak: overview.current_streak || 0,
          totalQuestions: overview.total_questions || 0,
          accuracy: overview.overall_accuracy || 0,
          strongAreas: overview.strongest_topic !== "N/A" ? [overview.strongest_topic] : [],
          weakAreas: analysis.weak_topics || [],
          recentDiagnoses: [
            { type: "conceptual", count: analysis.conceptual || 0 },
            { type: "careless",   count: analysis.careless || 0 },
            { type: "recall",     count: analysis.knowledge_gap || 0 },
            { type: "lowconf",    count: analysis.misread || 0 },
          ],
        });

        // ── Build recent mistakes from backend ──────────
        if (mistakesList && mistakesList.length > 0) {
          const mistakesFormatted = mistakesList.map((m, idx) => {
            // Map mistake_type to UI
            const typeMap = {
              conceptual: { label: "Conceptual Gap", icon: "🔴" },
              careless:   { label: "Careless Mistake", icon: "🟡" },
              knowledge_gap: { label: "Recall Gap", icon: "🔵" },
              misread:    { label: "Misread", icon: "🟣" },
            };
            const diag = typeMap[m.mistake_type] || typeMap.conceptual;
            const topic = m.topic || "General";

            // Try to find subject metadata from topic name
            const subjectKey = Object.keys(SUBJECT_META).find(k =>
              topic.toLowerCase().includes(k)
            );
            const meta = SUBJECT_META[subjectKey] || SUBJECT_META.aptitude;

            // Format relative timestamp
            const created = new Date(m.created_at);
            const hoursDiff = Math.round((Date.now() - created.getTime()) / (1000 * 60 * 60));
            const timestamp = hoursDiff < 1 ? "Just now"
              : hoursDiff < 24 ? `${hoursDiff} hours ago`
              : hoursDiff < 48 ? "Yesterday"
              : `${Math.round(hoursDiff / 24)} days ago`;

            return {
              id: m.id,
              question: `Question on ${topic}`,
              topic,
              category: subjectKey || "general",
              categoryIcon: meta.icon,
              categoryColor: meta.color,
              selectedAnswer: "Your answer",
              correctAnswer: "Correct answer",
              diagnosisType: m.mistake_type,
              diagnosisLabel: diag.label,
              diagnosisIcon: diag.icon,
              confidence: "medium",
              responseTime: 15,
              timestamp,
              explanation: m.notes || `You made a ${diag.label.toLowerCase()} on ${topic}. Review this topic to strengthen your understanding.`,
            };
          });
          setRecentMistakes(mistakesFormatted);
        }

        // ── Build confidence trend from entries ──────────
        if (confEntries && confEntries.length > 0) {
          // Group entries by day of week
          const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
          const grouped = {};
          confEntries.forEach(e => {
            const day = dayNames[new Date(e.created_at).getDay()];
            if (!grouped[day]) grouped[day] = { conf: [], acc: [] };
            grouped[day].conf.push(e.confidence_level * 20); // 1-5 → 20-100
            grouped[day].acc.push(e.was_correct ? 100 : 0);
          });

          const trendData = dayNames.map(day => {
            const g = grouped[day];
            if (!g || g.conf.length === 0) {
              return { day, avgConfidence: 0, accuracy: 0, questionsAttempted: 0 };
            }
            return {
              day,
              avgConfidence: Math.round(g.conf.reduce((a, b) => a + b, 0) / g.conf.length),
              accuracy: Math.round(g.acc.reduce((a, b) => a + b, 0) / g.acc.length),
              questionsAttempted: g.conf.length,
            };
          }).filter(d => d.questionsAttempted > 0);

          if (trendData.length > 0) setConfidenceTrend(trendData);
        }

        // ── Build weak topics from analysis ──────────────
        if (analysis.weak_topics && analysis.weak_topics.length > 0) {
          const weakFormatted = analysis.weak_topics.map((topic, idx) => {
            const subjectKey = Object.keys(SUBJECT_META).find(k =>
              topic.toLowerCase().includes(k)
            );
            const meta = SUBJECT_META[subjectKey] || SUBJECT_META.aptitude;

            return {
              topic,
              category: subjectKey || "general",
              categoryIcon: meta.icon,
              categoryColor: meta.color,
              mistakeCount: Math.max(1, analysis.total_mistakes - idx),
              lastMistakeType: analysis.most_common_type === "conceptual" ? "Conceptual Gap"
                : analysis.most_common_type === "careless" ? "Careless Mistake"
                : "Recall Gap",
              lastMistakeIcon: analysis.most_common_type === "conceptual" ? "🔴"
                : analysis.most_common_type === "careless" ? "🟡" : "🔵",
              masteryPct: Math.max(10, 60 - idx * 15),
              trend: idx === 0 ? "declining" : idx === 1 ? "stable" : "improving",
            };
          });
          setWeakTopics(weakFormatted);
        }

        // ── Build improvement path ──────────────────────
        const weakTops = analysis.weak_topics || [];
        if (weakTops.length > 0) {
          setImprovementPath([
            {
              step: 1,
              title: "Rebuild Foundations",
              description: `Re-learn the concepts with gaps — ${weakTops.slice(0, 2).join(" and ")}.`,
              icon: "🧱",
              status: "active",
              progress: 20,
              tasks: weakTops.slice(0, 2).map(t => `Review core concepts of ${t}`),
              color: "#dc2626",
            },
            {
              step: 2,
              title: "Fix Patterns",
              description: `Develop a pre-submit checklist for ${analysis.most_common_type || "common"} mistakes.`,
              icon: "🔧",
              status: "upcoming",
              progress: 0,
              tasks: [
                "Practice option elimination on 5 questions",
                "Time yourself — pause before confirming",
                "Build your personal error-check list",
              ],
              color: "#d97706",
            },
            {
              step: 3,
              title: "Strengthen Recall",
              description: "Use spaced repetition to cement weaker topics.",
              icon: "🧠",
              status: "upcoming",
              progress: 0,
              tasks: [
                "Create flashcards for weak topics",
                "Review tonight → in 2 days → in 1 week",
                "Track progress on each topic",
              ],
              color: "#2563eb",
            },
          ]);
        }

        // ── Build insights ──────────────────────────────
        setInsights([
          { icon: "🔴", label: "Conceptual Gaps", count: analysis.conceptual || 0, color: "#dc2626", bg: "rgba(239, 68, 68, 0.08)", tip: "Focus on understanding WHY, not just HOW." },
          { icon: "🟡", label: "Careless Errors",  count: analysis.careless || 0, color: "#d97706", bg: "rgba(245, 158, 11, 0.08)", tip: "Slow down at the final calculation step." },
          { icon: "🔵", label: "Recall Issues",    count: analysis.knowledge_gap || 0, color: "#2563eb", bg: "rgba(59, 130, 246, 0.08)", tip: "Use spaced repetition for these topics." },
          { icon: "🟣", label: "Misread Issues",   count: analysis.misread || 0, color: "#7c3aed", bg: "rgba(124, 58, 237, 0.08)", tip: "Read the question twice before answering." },
        ]);

        setUsingMock(false);
      } catch (err) {
        console.warn("Backend unavailable, using mock data:", err.message);
        setUsingMock(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, []);

  /* Confidence-accuracy gap insight */
  const avgConf = confidenceTrend.length > 0
    ? Math.round(confidenceTrend.reduce((s, d) => s + d.avgConfidence, 0) / confidenceTrend.length)
    : 0;
  const avgAcc = confidenceTrend.length > 0
    ? Math.round(confidenceTrend.reduce((s, d) => s + d.accuracy, 0) / confidenceTrend.length)
    : 0;
  const gap = avgConf - avgAcc;

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="dash-page">
          <div className="dash-inner">
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "center",
              justifyContent: "center", padding: "6rem 2rem", gap: "1.25rem",
            }}>
              <div style={{
                width: "40px", height: "40px",
                border: "3px solid var(--color-border)",
                borderTopColor: "var(--color-primary)",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }} />
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.9rem" }}>
                Loading your dashboard...
              </p>
              <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="dash-page">
        <div className="dash-inner">
          {/* ── Backend indicator ──────────────────────────── */}
          {usingMock && (
            <div style={{
              padding: "0.5rem 1rem", borderRadius: "var(--radius-md)",
              background: "rgba(245, 158, 11, 0.08)", color: "#d97706",
              fontSize: "0.75rem", fontWeight: 600, marginBottom: "1rem",
              textAlign: "center",
            }}>
              ⚠️ Backend unavailable — showing demo data
            </div>
          )}

          {/* ── Greeting ──────────────────────────────────── */}
          <div className="dash-greeting">
            <div className="dash-greeting-avatar">📊</div>
            <div>
              <h1>Your Learning Dashboard</h1>
              <p>
                A snapshot of your journey — mistakes to learn from, patterns to
                watch, and a clear path forward.
              </p>
            </div>
          </div>

          {/* ── Quick Stats ───────────────────────────────── */}
          <div className="dash-stats-row">
            <div className="dash-stat-card">
              <div className="dash-stat-value" style={{ color: "#6366f1" }}>
                {profile.totalQuestions}
              </div>
              <div className="dash-stat-label">Questions</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-value" style={{ color: "#10b981" }}>
                {profile.accuracy}%
              </div>
              <div className="dash-stat-label">Accuracy</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-value" style={{ color: "#f59e0b" }}>
                🔥 {profile.streak}
              </div>
              <div className="dash-stat-label">Day Streak</div>
            </div>
            <div className="dash-stat-card">
              <div className="dash-stat-value" style={{ color: "#dc2626" }}>
                {weakTopics.length}
              </div>
              <div className="dash-stat-label">Weak Areas</div>
            </div>
          </div>

          {/* ════════════════════════════════════════════════
              CONFIDENCE TREND CHART
              ════════════════════════════════════════════════ */}
          <div className="dash-section">
            <div className="dash-section-header">
              <div
                className="dash-section-icon"
                style={{ background: "linear-gradient(135deg,#6366f1,#818cf8)" }}
              >
                📈
              </div>
              <div>
                <div className="dash-section-title">Confidence vs Accuracy</div>
                <div className="dash-section-sub">
                  7-day trend — are you calibrated?
                </div>
              </div>
            </div>

            <div className="trend-chart-card">
              <div className="trend-legend">
                <div className="trend-legend-item">
                  <span
                    className="trend-legend-dot"
                    style={{ background: "#6366f1" }}
                  />
                  Confidence
                </div>
                <div className="trend-legend-item">
                  <span
                    className="trend-legend-dot"
                    style={{ background: "#10b981" }}
                  />
                  Accuracy
                </div>
              </div>

              <div className="trend-bars">
                {confidenceTrend.map((d, i) => (
                  <div key={i} className="trend-day-col">
                    <div className="trend-bar-group">
                      <div
                        className="trend-bar trend-bar-conf"
                        style={{ height: `${d.avgConfidence * 1.4}px` }}
                      >
                        <span className="trend-bar-tooltip">
                          {d.avgConfidence}%
                        </span>
                      </div>
                      <div
                        className="trend-bar trend-bar-acc"
                        style={{ height: `${d.accuracy * 1.4}px` }}
                      >
                        <span className="trend-bar-tooltip">
                          {d.accuracy}%
                        </span>
                      </div>
                    </div>
                    <div className="trend-day-label">{d.day}</div>
                    <div className="trend-day-count">
                      {d.questionsAttempted}q
                    </div>
                  </div>
                ))}
              </div>

              {gap > 10 && (
                <div className="trend-insight">
                  <span className="trend-insight-icon">💡</span>
                  <span>
                    Your confidence ({avgConf}%) is {gap} points higher than
                    your accuracy ({avgAcc}%). This suggests overconfidence —
                    slow down on questions where you feel &ldquo;sure&rdquo; and
                    double-check before confirming.
                  </span>
                </div>
              )}
              {gap < -5 && (
                <div className="trend-insight">
                  <span className="trend-insight-icon">🌟</span>
                  <span>
                    Your accuracy ({avgAcc}%) is {Math.abs(gap)} points higher
                    than your confidence ({avgConf}%). You know more than you
                    think! Trust your instincts.
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ════════════════════════════════════════════════
              RECENT MISTAKES
              ════════════════════════════════════════════════ */}
          <div className="dash-section">
            <div className="dash-section-header">
              <div
                className="dash-section-icon"
                style={{ background: "linear-gradient(135deg,#dc2626,#f87171)" }}
              >
                ❌
              </div>
              <div>
                <div className="dash-section-title">Recent Mistakes</div>
                <div className="dash-section-sub">
                  Learn from each one — tap to expand
                </div>
              </div>
            </div>

            <div className="mistakes-feed">
              {recentMistakes.map((m, idx) => (
                <div
                  key={m.id}
                  className="mistake-card"
                  onClick={() =>
                    setExpandedMistake(expandedMistake === m.id ? null : m.id)
                  }
                  style={{ animationDelay: `${0.15 + idx * 0.06}s` }}
                >
                  <div className="mistake-top">
                    <div className="mistake-question">{m.question}</div>
                    <div className="mistake-time">{m.timestamp}</div>
                  </div>

                  <div className="mistake-meta">
                    <span
                      className="mistake-category-chip"
                      style={{
                        background: `${m.categoryColor}12`,
                        color: m.categoryColor,
                      }}
                    >
                      {m.categoryIcon} {m.category}
                    </span>
                    <span
                      className="mistake-diagnosis-chip"
                      style={{
                        background:
                          m.diagnosisIcon === "🔴"
                            ? "rgba(239,68,68,.08)"
                            : m.diagnosisIcon === "🟡"
                              ? "rgba(245,158,11,.08)"
                              : "rgba(59,130,246,.08)",
                        color:
                          m.diagnosisIcon === "🔴"
                            ? "#dc2626"
                            : m.diagnosisIcon === "🟡"
                              ? "#d97706"
                              : "#2563eb",
                      }}
                    >
                      {m.diagnosisIcon} {m.diagnosisLabel}
                    </span>
                    <span className="mistake-speed-chip">
                      ⏱ {m.responseTime}s
                    </span>
                  </div>

                  {expandedMistake === m.id && (
                    <>
                      {m.selectedAnswer !== "Your answer" && (
                        <div className="mistake-answers">
                          <div className="mistake-answer-box mistake-answer-wrong">
                            <div className="mistake-answer-label">Your answer</div>
                            {m.selectedAnswer}
                          </div>
                          <div className="mistake-answer-box mistake-answer-correct">
                            <div className="mistake-answer-label">
                              Correct answer
                            </div>
                            {m.correctAnswer}
                          </div>
                        </div>
                      )}
                      <div
                        className="mistake-explanation"
                        style={{ borderColor: m.categoryColor }}
                      >
                        {m.explanation}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* ════════════════════════════════════════════════
              WEAK TOPICS
              ════════════════════════════════════════════════ */}
          <div className="dash-section">
            <div className="dash-section-header">
              <div
                className="dash-section-icon"
                style={{ background: "linear-gradient(135deg,#f59e0b,#fbbf24)" }}
              >
                ⚠️
              </div>
              <div>
                <div className="dash-section-title">Weak Topics</div>
                <div className="dash-section-sub">
                  Ranked by mistake frequency — lowest mastery first
                </div>
              </div>
            </div>

            <div className="weak-topics-grid">
              {weakTopics.map((wt, i) => (
                <div key={i} className="weak-topic-card">
                  <div
                    className="weak-topic-rank"
                    style={{
                      background: `${wt.categoryColor}15`,
                      color: wt.categoryColor,
                    }}
                  >
                    #{i + 1}
                  </div>

                  <div className="weak-topic-info">
                    <div className="weak-topic-name">
                      {wt.topic}
                      <span
                        style={{
                          fontSize: ".65rem",
                          fontWeight: 600,
                          color: wt.categoryColor,
                          opacity: 0.8,
                        }}
                      >
                        {wt.categoryIcon}
                      </span>
                    </div>
                    <div className="weak-topic-detail">
                      <span>
                        {wt.lastMistakeIcon} {wt.lastMistakeType}
                      </span>
                      <span>·</span>
                      <span>{wt.mistakeCount} mistakes</span>
                    </div>
                  </div>

                  <div className="weak-topic-mastery">
                    <div className="mastery-bar-track">
                      <div
                        className="mastery-bar-fill"
                        style={{
                          width: `${wt.masteryPct}%`,
                          background:
                            wt.masteryPct < 30
                              ? "#dc2626"
                              : wt.masteryPct < 50
                                ? "#f59e0b"
                                : "#10b981",
                        }}
                      />
                    </div>
                    <div
                      className="mastery-bar-label"
                      style={{
                        color:
                          wt.masteryPct < 30
                            ? "#dc2626"
                            : wt.masteryPct < 50
                              ? "#d97706"
                              : "#059669",
                      }}
                    >
                      {wt.masteryPct}% mastery
                    </div>
                  </div>

                  <span className={`weak-topic-trend trend-${wt.trend}`}>
                    {wt.trend === "improving"
                      ? "↑ improving"
                      : wt.trend === "declining"
                        ? "↓ declining"
                        : "→ stable"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ════════════════════════════════════════════════
              IMPROVEMENT PATH
              ════════════════════════════════════════════════ */}
          <div className="dash-section">
            <div className="dash-section-header">
              <div
                className="dash-section-icon"
                style={{ background: "linear-gradient(135deg,#10b981,#34d399)" }}
              >
                🗺️
              </div>
              <div>
                <div className="dash-section-title">Your Improvement Path</div>
                <div className="dash-section-sub">
                  3 steps to turn weaknesses into strengths
                </div>
              </div>
            </div>

            <div className="imp-timeline">
              {improvementPath.map((step) => (
                <div key={step.step} className="imp-step">
                  <div
                    className={`imp-step-dot ${step.status}`}
                    style={{ background: step.color }}
                  >
                    {step.icon}
                  </div>

                  <div className="imp-step-content">
                    <div className="imp-step-header">
                      <div className="imp-step-title">
                        Step {step.step}: {step.title}
                      </div>
                      <span className={`imp-step-badge ${step.status}`}>
                        {step.status === "active" ? "▶ In Progress" : "Upcoming"}
                      </span>
                    </div>

                    <div className="imp-step-desc">{step.description}</div>

                    <div className="imp-step-progress-track">
                      <div
                        className="imp-step-progress-fill"
                        style={{
                          width: `${step.progress}%`,
                          background: step.color,
                        }}
                      />
                    </div>

                    <div className="imp-step-tasks">
                      {step.tasks.map((task, j) => (
                        <div key={j} className="imp-task">
                          <span
                            className="imp-task-bullet"
                            style={{ background: step.color }}
                          />
                          {task}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Bottom CTA ────────────────────────────────── */}
          <div className="dash-bottom-cta">
            <h3>Ready to tackle your weak spots? 💪</h3>
            <p>
              Start a focused quiz on your weakest topics and watch your mastery
              grow.
            </p>
            <Link href="/quiz" className="dash-cta-btn">
              Start Focused Practice
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
