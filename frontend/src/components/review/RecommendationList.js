import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function RecommendationList({ recommendations = [] }) {
  if (recommendations.length === 0) {
    return (
      <Card style={{ textAlign: "center" }}>
        <p style={{ color: "var(--color-text-muted)" }}>No recommendations yet. Complete some quizzes first!</p>
      </Card>
    );
  }

  const typeIcons = {
    quiz: "📝",
    video: "🎬",
    article: "📖",
    practice: "🏋️",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-3)" }}>
      <h3 style={{ fontSize: "var(--font-size-lg)", fontWeight: 600, marginBottom: "var(--space-2)" }}>
        📋 Recommended for You
      </h3>
      {recommendations.map((rec, i) => (
        <Card key={i} style={{ padding: "var(--space-4)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", marginBottom: "var(--space-2)" }}>
                <span>{typeIcons[rec.resourceType] || "📌"}</span>
                <h4 style={{ fontSize: "var(--font-size-sm)", fontWeight: 600 }}>{rec.topic}</h4>
              </div>
              <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)" }}>
                {rec.reason}
              </p>
            </div>
            <Badge variant="primary">
              Priority: {Math.round(rec.priority * 100)}%
            </Badge>
          </div>
        </Card>
      ))}
    </div>
  );
}
