"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/quiz", label: "Quiz" },
  { href: "/history", label: "History" },
  { href: "/review", label: "Review" },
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
      background: "rgba(255, 255, 255, 0.9)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      borderBottom: "1px solid var(--color-border)",
      padding: "var(--space-4) var(--space-6)",
    }}>
      <div style={{
        maxWidth: "1100px",
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: "2px", textDecoration: "none" }}>
          <span style={{ fontSize: "1.5rem", fontWeight: 900, letterSpacing: "-0.02em" }}>
            <span style={{ color: "var(--logo-u1)" }}>U</span>
            <span style={{ color: "var(--logo-d)" }}>D</span>
            <span style={{ color: "var(--logo-a)" }}>A</span>
            <span style={{ color: "var(--logo-a2)" }}>A</span>
            <span style={{ color: "var(--logo-n)" }}>N</span>
          </span>
        </Link>

        {/* Nav Links */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-1)" }}>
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
                  color: isActive ? "var(--color-primary)" : "var(--color-text-secondary)",
                  background: isActive ? "var(--color-primary-glow)" : "transparent",
                  transition: "all var(--transition-fast)",
                  textDecoration: "none",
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
