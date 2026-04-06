export default function Footer() {
  return (
    <footer style={{
      borderTop: "1px solid var(--color-border)",
      padding: "var(--space-8) var(--space-6)",
      textAlign: "center",
      color: "var(--color-text-muted)",
      fontSize: "var(--font-size-sm)",
      marginTop: "var(--space-16)",
      background: "var(--color-bg-soft)",
    }}>
      <p style={{ fontWeight: 500 }}>
        © {new Date().getFullYear()}{" "}
        <span style={{ color: "var(--color-primary)", fontWeight: 700 }}>UDAAN</span>
        {" "}— Understanding Mistakes, Guiding Progress
      </p>
    </footer>
  );
}
