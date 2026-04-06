"use client";

export default function Input({
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
  id,
  style: customStyle = {},
  ...props
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      {label && (
        <label
          htmlFor={id}
          style={{
            fontSize: "var(--font-size-sm)",
            fontWeight: 500,
            color: "var(--color-text-secondary)",
          }}
        >
          {label}
        </label>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        style={{
          padding: "var(--space-3) var(--space-4)",
          borderRadius: "var(--radius-md)",
          border: "1px solid var(--color-border)",
          background: "var(--color-bg-card)",
          color: "var(--color-text)",
          fontSize: "var(--font-size-sm)",
          fontFamily: "var(--font-family)",
          outline: "none",
          transition: "border-color var(--transition-fast)",
          ...customStyle,
        }}
        {...props}
      />
    </div>
  );
}
