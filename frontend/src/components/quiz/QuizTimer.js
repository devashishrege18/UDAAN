"use client";

import { useState, useEffect, useRef } from "react";

export default function QuizTimer({ durationSeconds = 300, onTimeUp }) {
  const [remaining, setRemaining] = useState(durationSeconds);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalRef.current);
  }, [durationSeconds, onTimeUp]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = (remaining / durationSeconds) * 100;
  const isLow = remaining <= 60;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
      <div style={{
        width: "120px",
        height: "6px",
        borderRadius: "var(--radius-full)",
        background: "var(--color-bg-elevated)",
        overflow: "hidden",
      }}>
        <div style={{
          height: "100%",
          width: `${progress}%`,
          borderRadius: "var(--radius-full)",
          background: isLow
            ? "var(--color-error)"
            : "linear-gradient(90deg, var(--color-primary), var(--color-primary-light))",
          transition: "width 1s linear",
        }} />
      </div>
      <span style={{
        fontSize: "var(--font-size-sm)",
        fontWeight: 600,
        fontVariantNumeric: "tabular-nums",
        color: isLow ? "var(--color-error)" : "var(--color-text-secondary)",
      }}>
        {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
      </span>
    </div>
  );
}
