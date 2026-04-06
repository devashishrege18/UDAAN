"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { historyAPI, mistakesAPI, recommendationsAPI } from "@/lib/api";
import { DEFAULT_LEARNER_ID, SUBJECT_META } from "@/lib/constants";
import {
  RECOMMENDATIONS as MOCK_RECOMMENDATIONS,
  LEARNER_PROFILE as MOCK_PROFILE,
  MENTOR_INSIGHTS as MOCK_INSIGHTS,
} from "@/lib/mockData";
import "./review.css";

/* ── Map backend mistake types to UI insight cards ─────────── */
const INSIGHT_DEFS = [
  { key: "conceptual", icon: "🔴", label: "Conceptual Gaps", color: "#dc2626", bg: "rgba(239, 68, 68, 0.08)", tip: "Focus on understanding WHY, not just HOW." },
  { key: "careless",   icon: "🟡", label: "Careless Errors",  color: "#d97706", bg: "rgba(245, 158, 11, 0.08)", tip: "Slow down at the final calculation step." },
  { key: "knowledge_gap", icon: "🔵", label: "Recall Issues", color: "#2563eb", bg: "rgba(59, 130, 246, 0.08)", tip: "Use spaced repetition for these topics." },
  { key: "misread",    icon: "🟣", label: "Misread Issues",   color: "#7c3aed", bg: "rgba(124, 58, 237, 0.08)", tip: "Read the question twice before answering." },
];

/* ═══════════════════════════════════════════════════════════════
   Adaptive Learning — Personal Mentor Dashboard
   ═══════════════════════════════════════════════════════════════ */

export default function ReviewPage() {
  const [expandedPractice, setExpandedPractice] = useState(null);
  const [expandedReinforce, setExpandedReinforce] = useState(null);
  const [loading, setLoading] = useState(true);
  const [usingMock, setUsingMock] = useState(false);

  // ── Live data state ──────────────────────────────────────
  const [profile, setProfile] = useState(MOCK_PROFILE);
  const [insights, setInsights] = useState(MOCK_INSIGHTS);
  const [recommendations, setRecommendations] = useState(MOCK_RECOMMENDATIONS);

  const togglePractice = (id) =>
    setExpandedPractice((prev) => (prev === id ? null : id));
  const toggleReinforce = (id) =>
    setExpandedReinforce((prev) => (prev === id ? null : id));

  // ── Fetch data from backend ─────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      try {
        const [overview, analysis, recsBundle] = await Promise.all([
          historyAPI.getOverview(DEFAULT_LEARNER_ID),
          mistakesAPI.getAnalysis(DEFAULT_LEARNER_ID),
          recommendationsAPI.getBundle(DEFAULT_LEARNER_ID),
        ]);

        if (cancelled) return;

        // Build profile from backend
        setProfile({
          name: "Learner",
          streak: overview.current_streak || 0,
          totalQuestions: overview.total_questions || 0,
          accuracy: overview.overall_accuracy || 0,
          strongAreas: overview.strongest_topic !== "N/A" ? [overview.strongest_topic] : [],
          weakAreas: analysis.weak_topics?.map(t => ({
            topic: t, category: "", severity: "medium", mistakeType: "conceptual"
          })) || [],
          recentDiagnoses: [
            { type: "conceptual", count: analysis.conceptual || 0 },
            { type: "careless",   count: analysis.careless || 0 },
            { type: "recall",     count: analysis.knowledge_gap || 0 },
            { type: "lowconf",    count: analysis.misread || 0 },
          ],
        });

        // Build insights from backend analysis
        setInsights(
          INSIGHT_DEFS.map(def => ({
            ...def,
            count: analysis[def.key] || 0,
          }))
        );

        // Build recommendations from backend
        if (recsBundle.recommendations && recsBundle.recommendations.length > 0) {
          setRecommendations(
            recsBundle.recommendations.map((rec, idx) => {
              // Find the best matching subject metadata
              const subjectKey = Object.keys(SUBJECT_META).find(k =>
                rec.topic?.toLowerCase().includes(k) ||
                rec.reason?.toLowerCase().includes(k)
              );
              const meta = SUBJECT_META[subjectKey] || SUBJECT_META.aptitude;

              return {
                id: rec.id,
                topic: rec.topic,
                category: subjectKey || "general",
                categoryIcon: meta.icon,
                categoryColor: meta.color,
                categoryGradient: meta.gradient,
                priority: rec.priority >= 0.8 ? "high" : rec.priority >= 0.5 ? "medium" : "low",
                reason: rec.reason,
                mistakeType: rec.resource_type === "practice" ? "Practice Needed" : "Review Required",
                mistakeIcon: rec.priority >= 0.8 ? "🔴" : rec.priority >= 0.5 ? "🟡" : "🔵",
                estimatedTime: `${Math.round(10 + rec.priority * 10)} min`,
                practiceTask: {
                  title: `Practice: ${rec.topic}`,
                  description: `Focus on strengthening your understanding of ${rec.topic}.`,
                  problems: [
                    `Review core concepts of ${rec.topic}`,
                    `Attempt 3 practice problems`,
                    `Explain the key principles in your own words`,
                  ],
                  difficulty: rec.priority >= 0.8 ? "Medium-Hard" : "Easy-Medium",
                },
                reinforcement: {
                  title: `${rec.topic} — Key Concepts`,
                  keyPoints: [
                    `Revisit the fundamentals of ${rec.topic}`,
                    `Identify the specific gap causing mistakes`,
                    `Practice with increasing difficulty`,
                  ],
                  visualFormula: null,
                  mnemonics: null,
                  relatedTopics: [],
                },
              };
            })
          );
        }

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

  /* Get a contextual daily tip */
  const topDiagnosis = [...profile.recentDiagnoses].sort(
    (a, b) => b.count - a.count
  )[0];
  const mentorTip =
    insights.find(
      (m) =>
        (topDiagnosis?.type === "conceptual" && m.label === "Conceptual Gaps") ||
        (topDiagnosis?.type === "recall" && m.label === "Recall Issues") ||
        (topDiagnosis?.type === "careless" && m.label === "Careless Errors") ||
        (topDiagnosis?.type === "lowconf" && m.label === "Misread Issues")
    ) || insights[0];

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mentor-page">
          <div className="mentor-inner">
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
                Loading your mentor dashboard...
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

      <main className="mentor-page">
        <div className="mentor-inner">
          {/* ── Backend indicator ──────────────────────────────── */}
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

          {/* ── Greeting ──────────────────────────────────────── */}
          <div className="mentor-greeting">
            <div className="mentor-avatar">🎓</div>
            <div className="mentor-greeting-text">
              <h1>
                Your Mentor Dashboard
                <span className="mentor-streak">🔥 {profile.streak}-day streak</span>
              </h1>
              <p>
                Based on your {profile.totalQuestions} questions ({profile.accuracy}% accuracy), here&#39;s your personalized learning path.
              </p>
            </div>
          </div>

          {/* ── Mentor Tip ────────────────────────────────────── */}
          {mentorTip && topDiagnosis && (
            <div className="mentor-tip-bar">
              <span className="mentor-tip-emoji">💡</span>
              <div className="mentor-tip-text">
                <strong>Mentor Insight:</strong> Your biggest pattern is <strong>{mentorTip.label?.toLowerCase()}</strong> ({topDiagnosis.count} occurrences). {mentorTip.tip}
              </div>
            </div>
          )}

          {/* ── Diagnosis Insight Cards ————————————————————————— */}
          <div className="insight-grid">
            {insights.map((item, i) => (
              <div key={i} className="insight-card">
                <div
                  className="insight-icon-ring"
                  style={{ background: item.bg }}
                >
                  {item.icon}
                </div>
                <div>
                  <div className="insight-count" style={{ color: item.color }}>
                    {item.count}
                  </div>
                  <div className="insight-label">{item.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Strong Areas ───────────────────────────────────── */}
          <div className="mentor-section-header">
            <div className="mentor-section-icon">💪</div>
            <div>
              <div className="mentor-section-title">Your Strengths</div>
              <div className="mentor-section-sub">Topics you&#39;ve mastered</div>
            </div>
          </div>

          <div className="strong-area-list">
            {profile.strongAreas && profile.strongAreas.length > 0 ? (
              profile.strongAreas.map((area, i) => (
                <span key={i} className="strong-chip">
                  <span className="strong-chip-icon">✅</span> {area}
                </span>
              ))
            ) : (
              <span style={{ fontSize: "0.85rem", color: "var(--color-text-muted)" }}>
                Complete more quizzes to discover your strengths!
              </span>
            )}
          </div>

          {/* ── Recommendations ────────────────────────────────── */}
          <div className="mentor-section-header">
            <div className="mentor-section-icon">🎯</div>
            <div>
              <div className="mentor-section-title">Recommended Next</div>
              <div className="mentor-section-sub">
                Personalized topics based on your mistake patterns
              </div>
            </div>
          </div>

          <div className="rec-list">
            {recommendations.map((rec, idx) => (
              <div
                key={rec.id}
                className="rec-card"
                style={{
                  animationDelay: `${0.15 + idx * 0.08}s`,
                }}
              >
                {/* Top gradient strip */}
                <div
                  style={{
                    height: "3px",
                    background: rec.categoryGradient,
                  }}
                />

                {/* Header */}
                <div className="rec-header">
                  <div className="rec-header-left">
                    <div className="rec-topic-row">
                      <span className="rec-topic-name">{rec.topic}</span>
                      <span
                        className="rec-category-badge"
                        style={{
                          background: `${rec.categoryColor}12`,
                          color: rec.categoryColor,
                        }}
                      >
                        {rec.categoryIcon} {rec.category}
                      </span>
                      <span
                        className={`rec-priority-badge rec-priority-${rec.priority}`}
                      >
                        {rec.priority === "high" ? "⚡" : "→"} {rec.priority}
                      </span>
                    </div>
                  </div>
                  <div className="rec-header-meta">
                    <span className="rec-time-badge">
                      ⏱ {rec.estimatedTime}
                    </span>
                  </div>
                </div>

                {/* Why recommended */}
                <div className="rec-reason">
                  <div className="rec-reason-label">
                    🔍 Why this is recommended
                  </div>
                  <div className="rec-reason-text">{rec.reason}</div>
                  <div
                    className="rec-mistake-tag"
                    style={{
                      background:
                        rec.mistakeIcon === "🔴"
                          ? "rgba(239,68,68,0.08)"
                          : rec.mistakeIcon === "🟡"
                            ? "rgba(245,158,11,0.08)"
                            : "rgba(59,130,246,0.08)",
                      color:
                        rec.mistakeIcon === "🔴"
                          ? "#dc2626"
                          : rec.mistakeIcon === "🟡"
                            ? "#d97706"
                            : "#2563eb",
                    }}
                  >
                    {rec.mistakeIcon} {rec.mistakeType}
                  </div>
                </div>

                {/* Expandable sections */}
                <div className="rec-expand-sections">
                  {/* Practice Task Toggle */}
                  <button
                    className={`rec-expand-btn ${expandedPractice === rec.id ? "expanded" : ""}`}
                    onClick={() => togglePractice(rec.id)}
                  >
                    <span>📝 Practice Task — {rec.practiceTask.title}</span>
                    <span className="expand-icon">▼</span>
                  </button>

                  {expandedPractice === rec.id && (
                    <div className="rec-practice-panel">
                      <div className="practice-title">
                        {rec.practiceTask.title}
                      </div>
                      <div className="practice-desc">
                        {rec.practiceTask.description}
                      </div>

                      <div className="practice-problem-list">
                        {rec.practiceTask.problems.map((p, j) => (
                          <div key={j} className="practice-problem">
                            <span
                              className="practice-num"
                              style={{
                                background: `${rec.categoryColor}15`,
                                color: rec.categoryColor,
                              }}
                            >
                              {j + 1}
                            </span>
                            <span>{p}</span>
                          </div>
                        ))}
                      </div>

                      <div className="practice-difficulty">
                        📊 Difficulty: {rec.practiceTask.difficulty}
                      </div>

                      <Link
                        href="/quiz"
                        className="rec-start-btn"
                        style={{ background: rec.categoryGradient }}
                      >
                        Start Practice
                        <svg
                          width="14"
                          height="14"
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
                  )}

                  {/* Concept Reinforcement Toggle */}
                  {rec.reinforcement && (
                    <>
                      <button
                        className={`rec-expand-btn ${expandedReinforce === rec.id ? "expanded" : ""}`}
                        onClick={() => toggleReinforce(rec.id)}
                      >
                        <span>📖 Concept Reinforcement — {rec.reinforcement.title}</span>
                        <span className="expand-icon">▼</span>
                      </button>

                      {expandedReinforce === rec.id && (
                        <div className="rec-reinforce-panel">
                          <div className="reinforce-title">
                            {rec.reinforcement.title}
                          </div>

                          <div className="reinforce-points">
                            {rec.reinforcement.keyPoints.map((point, j) => (
                              <div key={j} className="reinforce-point">
                                <span
                                  className="reinforce-bullet"
                                  style={{ background: rec.categoryColor }}
                                />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>

                          {rec.reinforcement.visualFormula && (
                            <div
                              className="reinforce-formula-block"
                              style={{ borderColor: rec.categoryColor }}
                            >
                              {rec.reinforcement.visualFormula}
                            </div>
                          )}

                          {rec.reinforcement.mnemonics && (
                            <div
                              className="reinforce-mnemonic"
                              style={{ background: `${rec.categoryColor}08` }}
                            >
                              <span className="reinforce-mnemonic-icon">🧩</span>
                              <span>{rec.reinforcement.mnemonics}</span>
                            </div>
                          )}

                          {rec.reinforcement.relatedTopics && rec.reinforcement.relatedTopics.length > 0 && (
                            <div className="reinforce-related">
                              <span className="reinforce-related-label">
                                Related:
                              </span>
                              {rec.reinforcement.relatedTopics.map((rt, j) => (
                                <span key={j} className="reinforce-related-chip">
                                  {rt}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ── Bottom CTA ─────────────────────────────────────── */}
          <div className="mentor-bottom-cta">
            <h3>Ready to improve? 🚀</h3>
            <p>
              Jump into a practice session focused on your weakest areas and watch your accuracy climb.
            </p>
            <Link href="/quiz" className="mentor-cta-btn">
              Start Targeted Quiz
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
