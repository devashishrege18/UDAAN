"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/quiz", label: "Quiz", icon: "📝" },
  { href: "/history", label: "History", icon: "📊" },
  { href: "/review", label: "Review", icon: "🧠" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav style={{
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      background: "rgba(255, 255, 255, 0.85)",
      backdropFilter: "blur(20px) saturate(180%)",
      WebkitBackdropFilter: "blur(20px) saturate(180%)",
      borderBottom: "1px solid rgba(0, 0, 0, 0.04)",
      padding: "var(--space-3) var(--space-6)",
      transition: "all 0.3s ease",
    }}>
      <div style={{
        maxWidth: "1100px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        {/* Logo */}
        <Link href="/" style={{
          display: "flex",
          alignItems: "center",
          gap: "2px",
          textDecoration: "none",
          transition: "transform 0.3s ease",
        }}
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.05)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
        >
          <span style={{
            fontSize: "1.5rem",
            fontWeight: 900,
            letterSpacing: "-0.02em",
            fontFamily: "var(--font-heading)",
          }}>
            <span style={{ color: "var(--logo-u1)" }}>U</span>
            <span style={{ color: "var(--logo-d)" }}>D</span>
            <span style={{ color: "var(--logo-a)" }}>A</span>
            <span style={{ color: "var(--logo-a2)" }}>A</span>
            <span style={{ color: "var(--logo-n)" }}>N</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "var(--space-1)",
          background: "var(--color-bg-soft)",
          borderRadius: "var(--radius-full)",
          padding: "4px",
        }}>
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                style={{
                  padding: "var(--space-2) var(--space-5)",
                  borderRadius: "var(--radius-full)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: 600,
                  fontFamily: "var(--font-family)",
                  color: isActive ? "var(--color-primary)" : "var(--color-text-secondary)",
                  background: isActive ? "#ffffff" : "transparent",
                  boxShadow: isActive ? "0 2px 8px rgba(0,0,0,0.06)" : "none",
                  transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: "var(--space-2)",
                }}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
