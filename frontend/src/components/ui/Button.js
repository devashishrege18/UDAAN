"use client";

export default function Button({
  children,
  variant = "primary",
  size = "md",
  disabled = false,
  onClick,
  style: customStyle = {},
  ...props
}) {
  const baseStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "var(--space-2)",
    fontWeight: 600,
    borderRadius: "var(--radius-full)",
    border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.5 : 1,
    transition: "all var(--transition-fast)",
    fontFamily: "var(--font-family)",
  };

  const sizes = {
    sm: { padding: "var(--space-2) var(--space-4)", fontSize: "var(--font-size-xs)" },
    md: { padding: "var(--space-3) var(--space-6)", fontSize: "var(--font-size-sm)" },
    lg: { padding: "var(--space-4) var(--space-8)", fontSize: "var(--font-size-base)" },
  };

  const variants = {
    primary: {
      background: "linear-gradient(135deg, var(--color-primary), var(--color-primary-dark))",
      color: "white",
      boxShadow: "0 2px 12px rgba(99, 102, 241, 0.3)",
    },
    secondary: {
      background: "var(--color-bg-elevated)",
      color: "var(--color-text)",
      border: "1px solid var(--color-border)",
    },
    ghost: {
      background: "transparent",
      color: "var(--color-text-secondary)",
    },
    danger: {
      background: "linear-gradient(135deg, var(--color-error), #dc2626)",
      color: "white",
    },
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{ ...baseStyle, ...sizes[size], ...variants[variant], ...customStyle }}
      {...props}
    >
      {children}
    </button>
  );
}
