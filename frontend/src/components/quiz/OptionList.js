"use client";

export default function OptionList({ options = [], selectedId, onSelect, showResults = false }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      {options.map((option) => {
        const isSelected = selectedId === option.id;
        const isCorrect = option.isCorrect;

        let borderColor = "var(--color-border)";
        let bgColor = "var(--color-bg-card)";

        if (showResults && isCorrect) {
          borderColor = "var(--color-success)";
          bgColor = "rgba(16, 185, 129, 0.1)";
        } else if (showResults && isSelected && !isCorrect) {
          borderColor = "var(--color-error)";
          bgColor = "rgba(239, 68, 68, 0.1)";
        } else if (isSelected) {
          borderColor = "var(--color-primary-light)";
          bgColor = "var(--color-primary-glow)";
        }

        return (
          <button
            key={option.id}
            onClick={() => !showResults && onSelect?.(option.id)}
            disabled={showResults}
            style={{
              padding: "var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: `2px solid ${borderColor}`,
              background: bgColor,
              color: "var(--color-text)",
              textAlign: "left",
              fontSize: "var(--font-size-sm)",
              cursor: showResults ? "default" : "pointer",
              transition: "all var(--transition-fast)",
              fontFamily: "var(--font-family)",
            }}
          >
            {option.text}
          </button>
        );
      })}
    </div>
  );
}
