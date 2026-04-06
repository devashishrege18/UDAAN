"use client";

import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function QuizCard({ quiz, onStart }) {
  const difficultyColors = {
    easy: "success",
    medium: "warning",
    hard: "error",
  };

  return (
    <Card
      style={{ cursor: "pointer", transition: "all var(--transition-base)" }}
      onClick={() => onStart?.(quiz.id)}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-3)" }}>
        <h3 style={{ fontSize: "var(--font-size-lg)", fontWeight: 600 }}>
          {quiz.title}
        </h3>
        <Badge variant={difficultyColors[quiz.difficulty] || "default"}>
          {quiz.difficulty}
        </Badge>
      </div>
      <p style={{ color: "var(--color-text-muted)", fontSize: "var(--font-size-sm)", marginBottom: "var(--space-4)" }}>
        {quiz.subject} · {quiz.topic}
      </p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>
          {quiz.questionCount || 0} questions
        </span>
        <span style={{
          fontSize: "var(--font-size-xs)",
          color: "var(--color-primary-light)",
          fontWeight: 600,
        }}>
          Start →
        </span>
      </div>
    </Card>
  );
}
