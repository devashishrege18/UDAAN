export default function Badge({ children, variant = "default", style: customStyle = {} }) {
  const variants = {
    default: { background: "var(--color-bg-elevated)", color: "var(--color-text-secondary)" },
    success: { background: "rgba(16, 185, 129, 0.15)", color: "var(--color-success)" },
    error: { background: "rgba(239, 68, 68, 0.15)", color: "var(--color-error)" },
    warning: { background: "rgba(245, 158, 11, 0.15)", color: "var(--color-warning)" },
    info: { background: "rgba(59, 130, 246, 0.15)", color: "var(--color-info)" },
    primary: { background: "var(--color-primary-glow)", color: "var(--color-primary-light)" },
  };

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "var(--space-1) var(--space-3)",
        borderRadius: "var(--radius-full)",
        fontSize: "var(--font-size-xs)",
        fontWeight: 600,
        ...variants[variant],
        ...customStyle,
      }}
    >
      {children}
    </span>
  );
}
