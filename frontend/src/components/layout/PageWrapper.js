export default function PageWrapper({ children }) {
  return (
    <main className="container" style={{
      paddingTop: "calc(56px + var(--space-10))",
      paddingBottom: "var(--space-16)",
      minHeight: "100vh",
    }}>
      <div style={{
        opacity: 0,
        animation: "revealUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s forwards",
      }}>
        {children}
      </div>
    </main>
  );
}
