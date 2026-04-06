import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import Link from "next/link";

export default function Home() {
  return (
    <>
      <Navbar />

      {/* ── Hero Section ─────────────────────────────────────── */}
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
        {/* Subtle background decoration */}
        <div style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "400px",
          height: "400px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute",
          bottom: "-100px",
          left: "-60px",
          width: "350px",
          height: "350px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(236,72,153,0.05) 0%, transparent 70%)",
          pointerEvents: "none",
        }} />

        {/* Logo */}
        <div className="animate-fade-in" style={{ marginBottom: "var(--space-6)" }}>
          <h1 style={{
            fontSize: "clamp(3.5rem, 10vw, 6rem)",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1,
          }}>
            <span style={{ color: "#7c3aed" }}>U</span>
            <span style={{ color: "#ec4899" }}>D</span>
            <span style={{ color: "#f59e0b" }}>A</span>
            <span style={{ color: "#10b981" }}>A</span>
            <span style={{ color: "#3b82f6" }}>N</span>
          </h1>
        </div>

        {/* Tagline */}
        <p className="animate-fade-in-delay-1" style={{
          fontSize: "clamp(1.1rem, 2.5vw, 1.4rem)",
          color: "var(--color-text-secondary)",
          fontWeight: 500,
          maxWidth: "480px",
          lineHeight: 1.5,
          marginBottom: "var(--space-10)",
        }}>
          Understanding mistakes, guiding progress
        </p>

        {/* CTA Button */}
        <div className="animate-fade-in-delay-2">
          <Link href="/quiz" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-3)",
            padding: "var(--space-5) var(--space-12)",
            fontSize: "var(--font-size-lg)",
            fontWeight: 700,
            color: "#ffffff",
            background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
            borderRadius: "var(--radius-full)",
            boxShadow: "var(--shadow-btn)",
            transition: "all var(--transition-base)",
            textDecoration: "none",
            letterSpacing: "0.01em",
          }}>
            Start Learning
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>

        {/* Scroll hint */}
        <div className="animate-fade-in-delay-4" style={{
          position: "absolute",
          bottom: "var(--space-8)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "var(--space-2)",
          color: "var(--color-text-muted)",
          fontSize: "var(--font-size-xs)",
          fontWeight: 500,
        }}>
          <span>Explore</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ animation: "float 2s ease-in-out infinite" }}>
            <path d="M12 5v14M19 12l-7 7-7-7"/>
          </svg>
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────────── */}
      <section style={{
        padding: "var(--space-20) var(--space-6)",
        background: "var(--color-bg-soft)",
      }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
          <h2 style={{
            textAlign: "center",
            fontSize: "clamp(1.5rem, 3vw, 2rem)",
            fontWeight: 800,
            color: "var(--color-text)",
            marginBottom: "var(--space-4)",
          }}>
            How <span style={{ color: "var(--color-primary)" }}>UDAAN</span> helps you soar
          </h2>
          <p style={{
            textAlign: "center",
            color: "var(--color-text-secondary)",
            fontSize: "var(--font-size-base)",
            maxWidth: "500px",
            margin: "0 auto var(--space-12)",
          }}>
            A simple 4-step learning loop that adapts to you
          </p>

          {/* Steps Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "var(--space-6)",
          }}>
            {/* Step 1 */}
            <div style={{
              background: "var(--color-bg-card)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-8) var(--space-6)",
              textAlign: "center",
              border: "1px solid var(--color-border)",
              transition: "all var(--transition-base)",
            }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "var(--radius-lg)",
                background: "linear-gradient(135deg, rgba(124,58,237,0.1), rgba(124,58,237,0.05))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto var(--space-5)",
                fontSize: "1.5rem",
              }}>
                📝
              </div>
              <h3 style={{ fontSize: "var(--font-size-base)", fontWeight: 700, marginBottom: "var(--space-2)", color: "var(--color-text)" }}>
                Take a Quiz
              </h3>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Answer questions and rate how confident you feel about each answer
              </p>
            </div>

            {/* Step 2 */}
            <div style={{
              background: "var(--color-bg-card)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-8) var(--space-6)",
              textAlign: "center",
              border: "1px solid var(--color-border)",
              transition: "all var(--transition-base)",
            }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "var(--radius-lg)",
                background: "linear-gradient(135deg, rgba(236,72,153,0.1), rgba(236,72,153,0.05))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto var(--space-5)",
                fontSize: "1.5rem",
              }}>
                🔍
              </div>
              <h3 style={{ fontSize: "var(--font-size-base)", fontWeight: 700, marginBottom: "var(--space-2)", color: "var(--color-text)" }}>
                Understand Mistakes
              </h3>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                See exactly why you got it wrong — conceptual gap, careless error, or knowledge gap
              </p>
            </div>

            {/* Step 3 */}
            <div style={{
              background: "var(--color-bg-card)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-8) var(--space-6)",
              textAlign: "center",
              border: "1px solid var(--color-border)",
              transition: "all var(--transition-base)",
            }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "var(--radius-lg)",
                background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(245,158,11,0.05))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto var(--space-5)",
                fontSize: "1.5rem",
              }}>
                💡
              </div>
              <h3 style={{ fontSize: "var(--font-size-base)", fontWeight: 700, marginBottom: "var(--space-2)", color: "var(--color-text)" }}>
                Learn Step-by-Step
              </h3>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Get clear, simple explanations tailored to what you missed
              </p>
            </div>

            {/* Step 4 */}
            <div style={{
              background: "var(--color-bg-card)",
              borderRadius: "var(--radius-xl)",
              padding: "var(--space-8) var(--space-6)",
              textAlign: "center",
              border: "1px solid var(--color-border)",
              transition: "all var(--transition-base)",
            }}>
              <div style={{
                width: "56px",
                height: "56px",
                borderRadius: "var(--radius-lg)",
                background: "linear-gradient(135deg, rgba(16,185,129,0.1), rgba(16,185,129,0.05))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto var(--space-5)",
                fontSize: "1.5rem",
              }}>
                🚀
              </div>
              <h3 style={{ fontSize: "var(--font-size-base)", fontWeight: 700, marginBottom: "var(--space-2)", color: "var(--color-text)" }}>
                Track & Improve
              </h3>
              <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)", lineHeight: 1.6 }}>
                Watch your progress grow with streaks, XP, and personalized recommendations
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Bottom CTA ───────────────────────────────────────── */}
      <section style={{
        padding: "var(--space-20) var(--space-6)",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <h2 style={{
            fontSize: "clamp(1.5rem, 3vw, 2rem)",
            fontWeight: 800,
            color: "var(--color-text)",
            marginBottom: "var(--space-4)",
          }}>
            Ready to start your learning journey?
          </h2>
          <p style={{
            color: "var(--color-text-secondary)",
            fontSize: "var(--font-size-base)",
            marginBottom: "var(--space-8)",
          }}>
            Every mistake is a step forward. Let UDAAN guide the way.
          </p>
          <Link href="/quiz" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "var(--space-3)",
            padding: "var(--space-5) var(--space-12)",
            fontSize: "var(--font-size-lg)",
            fontWeight: 700,
            color: "#ffffff",
            background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
            borderRadius: "var(--radius-full)",
            boxShadow: "var(--shadow-btn)",
            transition: "all var(--transition-base)",
            textDecoration: "none",
          }}>
            Start Learning
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M12 5l7 7-7 7"/>
            </svg>
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
}
