import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";

export default function MistakeCard({ mistake }) {
  const typeConfig = {
    conceptual: { variant: "error", label: "Conceptual" },
    careless: { variant: "warning", label: "Careless" },
    knowledge_gap: { variant: "info", label: "Knowledge Gap" },
    misread: { variant: "default", label: "Misread" },
  };

  const config = typeConfig[mistake.mistakeType] || typeConfig.misread;

  return (
    <Card>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "var(--space-3)" }}>
        <h4 style={{ fontSize: "var(--font-size-sm)", fontWeight: 600, flex: 1 }}>
          {mistake.questionText || "Question"}
        </h4>
        <Badge variant={config.variant}>{config.label}</Badge>
      </div>
      {mistake.topic && (
        <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-2)" }}>
          Topic: {mistake.topic}
        </p>
      )}
      {mistake.notes && (
        <p style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
          {mistake.notes}
        </p>
      )}
    </Card>
  );
}
