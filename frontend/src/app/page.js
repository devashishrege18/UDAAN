"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import AnimatedBird from "@/components/ui/AnimatedBird";
import FloatingParticles from "@/components/ui/FloatingParticles";
import useScrollReveal from "@/hooks/useScrollReveal";
import Link from "next/link";

/* ── Scroll-revealed wrapper ───────────────────────────────── */
function RevealSection({ children, delay = 0, className = "", style = {} }) {
  const { ref, isRevealed } = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`scroll-reveal ${isRevealed ? "revealed" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </div>
  );
}

/* ── Step Card Component ───────────────────────────────────── */
function StepCard({ emoji, emojiGradient, title, description, index }) {
  const { ref, isRevealed } = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`scroll-reveal ${isRevealed ? "revealed" : ""}`}
      style={{ transitionDelay: `${index * 120}ms` }}
    >
      <div
        style={{
          background: "var(--color-bg-card)",
          borderRadius: "var(--radius-xl)",
          padding: "var(--space-8) var(--space-6)",
          textAlign: "center",
          border: "1px solid var(--color-border)",
          transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
          cursor: "default",
          position: "relative",
          overflow: "hidden",
        }}
        className="hover-lift"
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "rgba(124, 58, 237, 0.2)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--color-border)";
        }}
      >
        {/* Top accent line */}
        <div style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "3px",
          background: emojiGradient,
          borderRadius: "var(--radius-xl) var(--radius-xl) 0 0",
          opacity: 0.7,
        }} />

        <div style={{
          width: "64px",
          height: "64px",
          borderRadius: "var(--radius-lg)",
          background: emojiGradient.replace("1)", "0.1)").replace("0.05)", "0.05)"),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          margin: "0 auto var(--space-5)",
          fontSize: "1.7rem",
          transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
        }}
          className="step-icon"
        >
          {emoji}
        </div>

        <h3 style={{
          fontFamily: "var(--font-heading)",
          fontSize: "1.1rem",
          fontWeight: 700,
          marginBottom: "var(--space-2)",
          color: "var(--color-text)",
        }}>
          {title}
        </h3>
        <p style={{
          fontSize: "var(--font-size-sm)",
          color: "var(--color-text-secondary)",
          lineHeight: 1.7,
        }}>
          {description}
        </p>

        {/* Step number badge */}
        <div style={{
          position: "absolute",
          top: "16px",
          right: "16px",
          width: "24px",
          height: "24px",
          borderRadius: "50%",
          background: "var(--color-bg-elevated)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "0.65rem",
          fontWeight: 800,
          color: "var(--color-text-muted)",
          fontFamily: "var(--font-heading)",
        }}>
          {index + 1}
        </div>
      </div>
    </div>
  );
}

/* ── Feature Highlight ──────────────────────────────────────── */
function FeatureHighlight({ icon, title, description, color, delay }) {
  const { ref, isRevealed } = useScrollReveal();
  return (
    <div
      ref={ref}
      className={`scroll-reveal ${isRevealed ? "revealed" : ""}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="hover-glow" style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "var(--space-5)",
        padding: "var(--space-6)",
        borderRadius: "var(--radius-xl)",
        border: "1px solid var(--color-border)",
        background: "var(--color-bg-card)",
        transition: "all 0.35s ease",
      }}>
        <div style={{
          width: "48px",
          height: "48px",
          borderRadius: "var(--radius-lg)",
          background: `${color}15`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: "1.4rem",
          flexShrink: 0,
        }}>
          {icon}
        </div>
        <div>
          <h4 style={{
            fontFamily: "var(--font-heading)",
            fontSize: "1rem",
            fontWeight: 700,
            color: "var(--color-text)",
            marginBottom: "var(--space-1)",
          }}>
            {title}
          </h4>
          <p style={{
            fontSize: "var(--font-size-sm)",
            color: "var(--color-text-secondary)",
            lineHeight: 1.65,
          }}>
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   Home Page
   ═══════════════════════════════════════════════════════════════ */
export default function Home() {
  return (
    <>
      <Navbar />

      {/* ── Hero Section ─────────────────────────── */}
      <section style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "var(--space-20) var(--space-6) var(--space-12)",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Floating particles background */}
        <FloatingParticles count={15} />

        {/* Animated gradient orbs */}
        <div style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "450px",
          height: "450px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbFloat1 15s ease-in-out infinite",
        }} />
        <div style={{
          position: "absolute",
          bottom: "-100px",
          left: "-60px",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbFloat2 18s ease-in-out infinite",
        }} />
        <div style={{
          position: "absolute",
          top: "30%",
          left: "10%",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59,130,246,0.04) 0%, transparent 70%)",
          pointerEvents: "none",
          animation: "orbFloat3 12s ease-in-out infinite",
        }} />

        {/* Bird animation — flies from bottom to logo area */}
        <AnimatedBird />

        {/* Logo with letter pop animation */}
        <div style={{
          marginBottom: "var(--space-4)",
          position: "relative",
          zIndex: 5,
        }}>
          <h1 style={{
            fontSize: "clamp(3.5rem, 10vw, 6.5rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1,
            fontFamily: "var(--font-heading)",
          }}>
            {[
              { letter: "U", color: "#7c3aed", delay: "0.3s" },
              { letter: "D", color: "#ec4899", delay: "0.45s" },
              { letter: "A", color: "#f59e0b", delay: "0.6s" },
              { letter: "A", color: "#10b981", delay: "0.75s" },
              { letter: "N", color: "#3b82f6", delay: "0.9s" },
            ].map((item, i) => (
              <span
                key={i}
                style={{
                  color: item.color,
                  display: "inline-block",
                  opacity: 0,
                  animation: `letterPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) ${item.delay} forwards`,
                  textShadow: `0 4px 30px ${item.color}30`,
                }}
              >
                {item.letter}
              </span>
            ))}
          </h1>

          {/* Shimmer line under logo */}
          <div className="shimmer-line" style={{
            maxWidth: "200px",
            margin: "var(--space-3) auto 0",
            opacity: 0,
            animation: "fadeIn 0.6s ease 1.2s forwards",
          }} />
        </div>

        {/* Tagline */}
        <p style={{
          fontSize: "clamp(1.05rem, 2.5vw, 1.35rem)",
          color: "var(--color-text-secondary)",
          fontWeight: 500,
          maxWidth: "520px",
          lineHeight: 1.6,
          marginBottom: "var(--space-10)",
          opacity: 0,
          animation: "revealUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 1.1s forwards",
          fontFamily: "var(--font-family)",
          letterSpacing: "-0.01em",
        }}>
          Understanding mistakes, guiding progress —{" "}
          <span style={{
            background: "linear-gradient(135deg, #7c3aed, #ec4899)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            fontWeight: 700,
          }}>
            your path to mastery
          </span>
        </p>

        {/* CTA Button */}
        <div style={{
          opacity: 0,
          animation: "revealUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) 1.3s forwards",
          position: "relative",
          zIndex: 5,
        }}>
          <Link href="/quiz" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-3)",
            padding: "var(--space-5) var(--space-12)",
            fontSize: "var(--font-size-lg)",
            fontWeight: 700,
            fontFamily: "var(--font-heading)",
            color: "#ffffff",
            background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
            borderRadius: "var(--radius-full)",
            boxShadow: "var(--shadow-btn)",
            transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
            textDecoration: "none",
            letterSpacing: "0.01em",
            position: "relative",
            overflow: "hidden",
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px) scale(1.02)";
              e.currentTarget.style.boxShadow = "0 8px 32px rgba(124,58,237,0.45)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.boxShadow = "var(--shadow-btn)";
            }}
          >
            Start Learning
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>

        {/* Scroll hint */}
        <div style={{
          position: "absolute",
          bottom: "var(--space-8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-2)",
          color: "var(--color-text-muted)",
          fontSize: "var(--font-size-xs)",
          fontWeight: 600,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          opacity: 0,
          animation: "fadeIn 0.6s ease 2s forwards",
        }}>
          <span>Explore</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ animation: "float 2s ease-in-out infinite" }}>
            <path d="M12 5v14M19 12l-7 7-7-7"/>
          </svg>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────── */}
      <section style={{
        padding: "var(--space-24) var(--space-6)",
        background: "var(--color-bg-soft)",
        position: "relative",
      }}>
        {/* Section divider shimmer */}
        <div className="shimmer-line" style={{
          position: "absolute",
          top: 0,
          left: "10%",
          right: "10%",
        }} />

        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <RevealSection>
            <h2 style={{
              textAlign: "center",
              fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
              fontWeight: 800,
              color: "var(--color-text)",
              marginBottom: "var(--space-4)",
              fontFamily: "var(--font-heading)",
              letterSpacing: "-0.02em",
            }}>
              How{" "}
              <span style={{
                background: "linear-gradient(135deg, #7c3aed, #ec4899)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                UDAAN
              </span>
              {" "}helps you soar
            </h2>
          </RevealSection>

          <RevealSection delay={100}>
            <p style={{
              textAlign: "center",
              color: "var(--color-text-secondary)",
              fontSize: "var(--font-size-base)",
              maxWidth: "500px",
              margin: "0 auto var(--space-12)",
              lineHeight: 1.6,
            }}>
              A simple 4-step learning loop that adapts to you
            </p>
          </RevealSection>

          {/* Steps Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "var(--space-6)",
          }}>
            <StepCard
              emoji="📝"
              emojiGradient="linear-gradient(135deg, rgba(124,58,237,0.8), rgba(124,58,237,0.4))"
              title="Take a Quiz"
              description="Answer questions and rate how confident you feel about each answer"
              index={0}
            />
            <StepCard
              emoji="🔍"
              emojiGradient="linear-gradient(135deg, rgba(236,72,153,0.8), rgba(236,72,153,0.4))"
              title="Understand Mistakes"
              description="See exactly why you got it wrong — conceptual gap, careless error, or knowledge gap"
              index={1}
            />
            <StepCard
              emoji="💡"
              emojiGradient="linear-gradient(135deg, rgba(245,158,11,0.8), rgba(245,158,11,0.4))"
              title="Learn Step-by-Step"
              description="Get clear, simple explanations tailored to what you missed"
              index={2}
            />
            <StepCard
              emoji="🚀"
              emojiGradient="linear-gradient(135deg, rgba(16,185,129,0.8), rgba(16,185,129,0.4))"
              title="Track & Improve"
              description="Watch your progress grow with streaks, XP, and personalized recommendations"
              index={3}
            />
          </div>
        </div>
      </section>

      {/* ── Features Section (NEW) ────────────────── */}
      <section style={{
        padding: "var(--space-24) var(--space-6)",
        position: "relative",
      }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <RevealSection>
            <div style={{ textAlign: "center", marginBottom: "var(--space-12)" }}>
              <span style={{
                display: "inline-block",
                fontSize: "var(--font-size-xs)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "var(--color-primary)",
                background: "var(--color-primary-glow)",
                padding: "var(--space-2) var(--space-5)",
                borderRadius: "var(--radius-full)",
                marginBottom: "var(--space-4)",
              }}>
                Why UDAAN?
              </span>
              <h2 style={{
                fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
                fontWeight: 800,
                color: "var(--color-text)",
                fontFamily: "var(--font-heading)",
                letterSpacing: "-0.02em",
                marginTop: "var(--space-4)",
              }}>
                Built for{" "}
                <span className="gradient-text" style={{ fontWeight: 900 }}>
                  smarter learning
                </span>
              </h2>
            </div>
          </RevealSection>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "var(--space-5)",
          }}>
            <FeatureHighlight
              icon="🧠"
              title="AI-Powered Diagnosis"
              description="Smart classification pinpoints whether your mistake is conceptual, procedural, or a careless slip."
              color="#7c3aed"
              delay={0}
            />
            <FeatureHighlight
              icon="🎯"
              title="Confidence Tracking"
              description="Self-assess before revealing answers — discover blind spots in your understanding."
              color="#ec4899"
              delay={120}
            />
            <FeatureHighlight
              icon="📊"
              title="Visual Progress"
              description="Beautiful dashboards show your growth over time with detailed analytics."
              color="#3b82f6"
              delay={240}
            />
            <FeatureHighlight
              icon="⚡"
              title="Adaptive Practice"
              description="Questions adapt to your weak areas so you focus where it matters most."
              color="#f59e0b"
              delay={360}
            />
          </div>
        </div>
      </section>

      {/* ── Stats Banner (NEW) ────────────────────── */}
      <section style={{
        padding: "var(--space-16) var(--space-6)",
        background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative circles */}
        <div style={{
          position: "absolute",
          top: "-50px",
          right: "-50px",
          width: "200px",
          height: "200px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.05)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute",
          bottom: "-30px",
          left: "-30px",
          width: "150px",
          height: "150px",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.03)",
          pointerEvents: "none",
        }} />

        <div style={{
          maxWidth: "900px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "var(--space-8)",
          textAlign: "center",
        }}>
          {[
            { value: "4-Step", label: "Learning Loop" },
            { value: "AI", label: "Mistake Diagnosis" },
            { value: "Real-time", label: "Confidence Tracking" },
            { value: "100%", label: "Personalized" },
          ].map((stat, i) => (
            <RevealSection key={i} delay={i * 100}>
              <div>
                <div style={{
                  fontSize: "clamp(1.5rem, 3vw, 2rem)",
                  fontWeight: 900,
                  color: "#ffffff",
                  fontFamily: "var(--font-heading)",
                  marginBottom: "var(--space-1)",
                }}>
                  {stat.value}
                </div>
                <div style={{
                  fontSize: "var(--font-size-sm)",
                  color: "rgba(255,255,255,0.7)",
                  fontWeight: 500,
                }}>
                  {stat.label}
                </div>
              </div>
            </RevealSection>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ───────────────────────────── */}
      <section style={{
        padding: "var(--space-24) var(--space-6)",
        textAlign: "center",
        position: "relative",
      }}>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <RevealSection>
            <div style={{
              fontSize: "3rem",
              marginBottom: "var(--space-4)",
              animation: "float 3s ease-in-out infinite",
              display: "inline-block",
            }}>
              🚀
            </div>
          </RevealSection>

          <RevealSection delay={100}>
            <h2 style={{
              fontSize: "clamp(1.5rem, 3vw, 2.2rem)",
              fontWeight: 800,
              color: "var(--color-text)",
              marginBottom: "var(--space-4)",
              fontFamily: "var(--font-heading)",
              letterSpacing: "-0.02em",
            }}>
              Ready to start your learning journey?
            </h2>
          </RevealSection>

          <RevealSection delay={200}>
            <p style={{
              color: "var(--color-text-secondary)",
              fontSize: "var(--font-size-base)",
              marginBottom: "var(--space-8)",
              lineHeight: 1.65,
            }}>
              Every mistake is a step forward. Let UDAAN guide the way.
            </p>
          </RevealSection>

          <RevealSection delay={300}>
            <Link href="/quiz" style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-3)",
              padding: "var(--space-5) var(--space-12)",
              fontSize: "var(--font-size-lg)",
              fontWeight: 700,
              fontFamily: "var(--font-heading)",
              color: "#ffffff",
              background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
              borderRadius: "var(--radius-full)",
              boxShadow: "var(--shadow-btn)",
              transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
              textDecoration: "none",
            }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-3px) scale(1.02)";
                e.currentTarget.style.boxShadow = "0 8px 32px rgba(124,58,237,0.45)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0) scale(1)";
                e.currentTarget.style.boxShadow = "var(--shadow-btn)";
              }}
            >
              Start Learning
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </Link>
          </RevealSection>
        </div>
      </section>

      <Footer />
    </>
  );
}
