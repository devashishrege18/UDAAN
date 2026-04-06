"use client";

export default function Sidebar({ items = [], active = "", onSelect }) {
  return (
    <aside style={{
      width: "240px",
      background: "var(--color-bg-card)",
      borderRight: "1px solid var(--color-border)",
      borderRadius: "var(--radius-lg)",
      padding: "var(--space-4)",
      display: "flex",
      flexDirection: "column",
      gap: "var(--space-1)",
    }}>
      {items.map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect?.(item.id)}
          style={{
            padding: "var(--space-3) var(--space-4)",
            borderRadius: "var(--radius-md)",
            border: "none",
            background: active === item.id ? "var(--color-primary-glow)" : "transparent",
            color: active === item.id ? "var(--color-primary-light)" : "var(--color-text-secondary)",
            fontSize: "var(--font-size-sm)",
            fontWeight: 500,
            textAlign: "left",
            transition: "all var(--transition-fast)",
            cursor: "pointer",
          }}
        >
          {item.label}
        </button>
      ))}
    </aside>
  );
}
