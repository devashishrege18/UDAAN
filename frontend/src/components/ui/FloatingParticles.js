"use client";

import { useEffect, useState } from "react";

/**
 * Floating particles that drift upward in the hero section
 * for a magical, dynamic feel.
 */
export default function FloatingParticles({ count = 12 }) {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const colors = [
      "rgba(124, 58, 237, 0.15)",
      "rgba(236, 72, 153, 0.12)",
      "rgba(245, 158, 11, 0.12)",
      "rgba(16, 185, 129, 0.12)",
      "rgba(59, 130, 246, 0.12)",
    ];

    const generated = Array.from({ length: count }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      size: 4 + Math.random() * 8,
      delay: Math.random() * 8,
      duration: 8 + Math.random() * 12,
      color: colors[i % colors.length],
      blur: Math.random() > 0.5,
    }));
    setParticles(generated);
  }, [count]);

  if (particles.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            bottom: "-20px",
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: "50%",
            background: p.color,
            filter: p.blur ? "blur(2px)" : "none",
            animation: `${p.id % 2 === 0 ? "particleRise" : "particleRise2"} ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
