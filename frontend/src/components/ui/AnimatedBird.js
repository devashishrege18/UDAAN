"use client";

import { useEffect, useState } from "react";

/**
 * Animated black bird that flies from the bottom of the page
 * up to the UDAAN logo, then settles and gently bobs.
 */
export default function AnimatedBird() {
  const [phase, setPhase] = useState("flying"); // flying → settling → idle

  useEffect(() => {
    // After flight animation ends (2.8s), transition to settling
    const flyTimer = setTimeout(() => setPhase("settling"), 2800);
    // After settling (0.6s), go idle
    const settleTimer = setTimeout(() => setPhase("idle"), 3400);
    return () => {
      clearTimeout(flyTimer);
      clearTimeout(settleTimer);
    };
  }, []);

  const getAnimation = () => {
    switch (phase) {
      case "flying":
        return "birdFly 2.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards";
      case "settling":
        return "birdSettle 0.6s ease-in-out forwards";
      case "idle":
        return "birdIdle 3s ease-in-out infinite";
      default:
        return "none";
    }
  };

  return (
    <div
      style={{
        position: "absolute",
        bottom: "40px",
        left: "50%",
        marginLeft: "-20px",
        zIndex: 10,
        animation: getAnimation(),
        pointerEvents: "none",
      }}
    >
      {/* Bird SVG */}
      <svg
        width="40"
        height="40"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.2))" }}
      >
        {/* Body */}
        <ellipse cx="32" cy="34" rx="12" ry="9" fill="#1a1a2e" />
        {/* Head */}
        <circle cx="42" cy="26" r="7" fill="#1a1a2e" />
        {/* Eye */}
        <circle cx="44.5" cy="24.5" r="2" fill="white" />
        <circle cx="45" cy="24" r="1" fill="#1a1a2e" />
        {/* Eye shine */}
        <circle cx="45.5" cy="23.5" r="0.5" fill="white" />
        {/* Beak */}
        <polygon points="49,25 55,26 49,28" fill="#f59e0b" />
        {/* Left Wing */}
        <g style={{
          transformOrigin: "32px 30px",
          animation: phase === "flying"
            ? "wingFlap 0.25s ease-in-out infinite"
            : "none",
        }}>
          <path
            d="M20 34 C10 20, 8 14, 14 10 C18 8, 24 16, 28 28 Z"
            fill="#2d2d4e"
          />
          {/* Wing highlight */}
          <path
            d="M22 30 C14 20, 12 16, 16 12 C18 11, 22 17, 25 26 Z"
            fill="#3d3d5c"
            opacity="0.6"
          />
        </g>
        {/* Right Wing (behind body) */}
        <g style={{
          transformOrigin: "32px 30px",
          animation: phase === "flying"
            ? "wingFlap 0.25s ease-in-out 0.08s infinite"
            : "none",
        }}>
          <path
            d="M36 32 C40 18, 44 12, 40 8 C38 6, 34 14, 33 26 Z"
            fill="#2d2d4e"
            opacity="0.7"
          />
        </g>
        {/* Tail */}
        <path
          d="M20 36 C12 38, 8 42, 10 44 C12 44, 18 40, 22 37 Z"
          fill="#2d2d4e"
        />
        {/* Feet (visible when idle) */}
        {phase !== "flying" && (
          <>
            <line x1="30" y1="43" x2="28" y2="50" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="34" y1="43" x2="36" y2="50" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" />
            {/* Toes */}
            <line x1="28" y1="50" x2="25" y2="51" stroke="#f59e0b" strokeWidth="1" strokeLinecap="round" />
            <line x1="28" y1="50" x2="29" y2="52" stroke="#f59e0b" strokeWidth="1" strokeLinecap="round" />
            <line x1="36" y1="50" x2="39" y2="51" stroke="#f59e0b" strokeWidth="1" strokeLinecap="round" />
            <line x1="36" y1="50" x2="35" y2="52" stroke="#f59e0b" strokeWidth="1" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
