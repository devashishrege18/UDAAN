import Card from "@/components/ui/Card";

export default function HistoryTimeline({ entries = [] }) {
  if (entries.length === 0) {
    return (
      <Card style={{ textAlign: "center" }}>
        <p style={{ color: "var(--color-text-muted)" }}>No quiz history yet. Start a quiz to see your timeline!</p>
      </Card>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
      {entries.map((entry, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            gap: "var(--space-4)",
            alignItems: "flex-start",
          }}
        >
          {/* Timeline dot and line */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: "20px" }}>
            <div style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              background: entry.percentage >= 70
                ? "var(--color-success)"
                : entry.percentage >= 40
                  ? "var(--color-warning)"
                  : "var(--color-error)",
              flexShrink: 0,
            }} />
            {i < entries.length - 1 && (
              <div style={{
                width: "2px",
                flex: 1,
                minHeight: "40px",
                background: "var(--color-border)",
              }} />
            )}
          </div>

          {/* Content */}
          <Card style={{ flex: 1, padding: "var(--space-4)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <h4 style={{ fontSize: "var(--font-size-sm)", fontWeight: 600 }}>{entry.quizTitle}</h4>
                <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>
                  {entry.subject} · {entry.topic}
                </p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{
                  fontSize: "var(--font-size-lg)",
                  fontWeight: 700,
                  color: entry.percentage >= 70 ? "var(--color-success)" : entry.percentage >= 40 ? "var(--color-warning)" : "var(--color-error)",
                }}>
                  {entry.percentage}%
                </p>
                <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>
                  {entry.score}/{entry.total}
                </p>
              </div>
            </div>
          </Card>
        </div>
      ))}
    </div>
  );
}
