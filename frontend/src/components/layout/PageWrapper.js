export default function PageWrapper({ children }) {
  return (
    <main className="container" style={{
      paddingTop: "calc(60px + var(--space-10))",
      paddingBottom: "var(--space-16)",
      minHeight: "100vh",
    }}>
      <div className="animate-fade-in">
        {children}
      </div>
    </main>
  );
}
