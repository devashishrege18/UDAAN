import Card from "@/components/ui/Card";

export default function PerformanceChart({ data = {} }) {
  const { overallAccuracy = 0, totalQuizzes = 0, totalQuestions = 0, recentTrend = "stable" } = data;

  const trendConfig = {
    improving: { color: "var(--color-success)", icon: "↑", label: "Improving" },
    declining: { color: "var(--color-error)", icon: "↓", label: "Declining" },
    stable: { color: "var(--color-warning)", icon: "→", label: "Stable" },
  };

  const trend = trendConfig[recentTrend] || trendConfig.stable;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "var(--space-4)" }}>
      <Card>
        <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-2)" }}>
          Overall Accuracy
        </p>
        <p style={{ fontSize: "var(--font-size-3xl)", fontWeight: 800, color: "var(--color-primary-light)" }}>
          {overallAccuracy}%
        </p>
      </Card>

      <Card>
        <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-2)" }}>
          Quizzes Taken
        </p>
        <p style={{ fontSize: "var(--font-size-3xl)", fontWeight: 800 }}>
          {totalQuizzes}
        </p>
      </Card>

      <Card>
        <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-2)" }}>
          Questions Answered
        </p>
        <p style={{ fontSize: "var(--font-size-3xl)", fontWeight: 800 }}>
          {totalQuestions}
        </p>
      </Card>

      <Card>
        <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-2)" }}>
          Recent Trend
        </p>
        <p style={{ fontSize: "var(--font-size-2xl)", fontWeight: 800, color: trend.color }}>
          {trend.icon} {trend.label}
        </p>
      </Card>
    </div>
  );
}
