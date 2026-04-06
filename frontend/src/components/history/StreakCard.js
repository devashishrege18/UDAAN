import Card from "@/components/ui/Card";

export default function StreakCard({ currentStreak = 0, totalXP = 0 }) {
  return (
    <Card style={{
      background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(99, 102, 241, 0.1))",
      borderColor: "rgba(245, 158, 11, 0.2)",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-1)" }}>
            🔥 Current Streak
          </p>
          <p style={{ fontSize: "var(--font-size-3xl)", fontWeight: 800, color: "var(--color-accent)" }}>
            {currentStreak} <span style={{ fontSize: "var(--font-size-sm)", fontWeight: 500 }}>days</span>
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: "var(--font-size-xs)", color: "var(--color-text-muted)", marginBottom: "var(--space-1)" }}>
            ⭐ Total XP
          </p>
          <p style={{ fontSize: "var(--font-size-2xl)", fontWeight: 700, color: "var(--color-primary-light)" }}>
            {totalXP.toLocaleString()}
          </p>
        </div>
      </div>
    </Card>
  );
}
