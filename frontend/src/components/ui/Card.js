export default function Card({ children, style: customStyle = {}, className = "", ...props }) {
  return (
    <div
      className={`glass ${className}`}
      style={{
        padding: "var(--space-6)",
        borderRadius: "var(--radius-lg)",
        transition: "all var(--transition-base)",
        ...customStyle,
      }}
      {...props}
    >
      {children}
    </div>
  );
}
