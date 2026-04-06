"use client";

export default function ConfidenceSlider({ value = 3, onChange }) {
  const labels = ["Very Unsure", "Unsure", "Neutral", "Confident", "Very Confident"];
  const colors = ["var(--color-error)", "#f97316", "var(--color-warning)", "#84cc16", "var(--color-success)"];

  return (
    <div style={{ padding: "var(--space-4) 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "var(--space-2)" }}>
        <span style={{ fontSize: "var(--font-size-sm)", fontWeight: 500, color: "var(--color-text-secondary)" }}>
          Confidence Level
        </span>
        <span style={{ fontSize: "var(--font-size-sm)", fontWeight: 600, color: colors[value - 1] }}>
          {labels[value - 1]}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        value={value}
        onChange={(e) => onChange?.(Number(e.target.value))}
        style={{
          width: "100%",
          accentColor: colors[value - 1],
          height: "6px",
          cursor: "pointer",
        }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "var(--space-1)" }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>{n}</span>
        ))}
      </div>
    </div>
  );
}
