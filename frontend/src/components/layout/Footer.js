export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid var(--color-border)",
      padding: "var(--space-10) var(--space-6)",
      textAlign: "center",
      color: "var(--color-text-muted)",
      fontSize: "var(--font-size-sm)",
      marginTop: "var(--space-16)",
      background: "var(--color-bg-soft)",
      position: "relative",
    }}>
      {/* Top shimmer */}
      <div className="shimmer-line" style={{
        position: "absolute",
        top: 0,
        left: "20%",
        right: "20%",
      }} />

      <p style={{ fontWeight: 500, lineHeight: 1.8 }}>
        © {new Date().getFullYear()}{" "}
        <span style={{
          fontFamily: "var(--font-heading)",
          fontWeight: 800,
          background: "linear-gradient(135deg, #7c3aed, #ec4899)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
        }}>
          UDAAN
        </span>
        {" "}— Understanding Mistakes, Guiding Progress
      </p>
      <p style={{
        fontSize: "var(--font-size-xs)",
        color: "var(--color-text-muted)",
        marginTop: "var(--space-2)",
        opacity: 0.7,
      }}>
        Built with ❤️ for better learning
      </p>
    </footer>
  );
}
