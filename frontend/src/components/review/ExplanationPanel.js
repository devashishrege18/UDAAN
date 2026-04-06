import Card from "@/components/ui/Card";

export default function ExplanationPanel({ explanation }) {
  if (!explanation) return null;

  return (
    <Card style={{
      borderLeft: "3px solid var(--color-primary)",
    }}>
      <h4 style={{ fontSize: "var(--font-size-base)", fontWeight: 600, marginBottom: "var(--space-3)" }}>
        💡 Explanation
      </h4>

      {explanation.correctOption && (
        <p style={{
          fontSize: "var(--font-size-sm)",
          color: "var(--color-success)",
          fontWeight: 500,
          marginBottom: "var(--space-4)",
        }}>
          Correct Answer: {explanation.correctOption}
        </p>
      )}

      <p style={{
        fontSize: "var(--font-size-sm)",
        color: "var(--color-text-secondary)",
        lineHeight: 1.7,
        marginBottom: "var(--space-4)",
      }}>
        {explanation.explanation}
      </p>

      {explanation.steps?.length > 0 && (
        <div style={{ marginBottom: "var(--space-4)" }}>
          <h5 style={{ fontSize: "var(--font-size-sm)", fontWeight: 600, marginBottom: "var(--space-2)" }}>
            Step-by-step:
          </h5>
          <ol style={{
            paddingLeft: "var(--space-6)",
            display: "flex",
            flexDirection: "column",
            gap: "var(--space-2)",
          }}>
            {explanation.steps.map((step, i) => (
              <li key={i} style={{ fontSize: "var(--font-size-sm)", color: "var(--color-text-secondary)" }}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {explanation.tip && (
        <div style={{
          background: "rgba(245, 158, 11, 0.08)",
          padding: "var(--space-3) var(--space-4)",
          borderRadius: "var(--radius-md)",
          fontSize: "var(--font-size-sm)",
          color: "var(--color-accent-light)",
        }}>
          💡 Tip: {explanation.tip}
        </div>
      )}
    </Card>
  );
}
