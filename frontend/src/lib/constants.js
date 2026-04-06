/**
 * UDAAN — Application constants.
 */

export const APP_NAME = "UDAAN";

/** Default learner ID for the demo (no auth system). */
export const DEFAULT_LEARNER_ID = "learner-1";

/** UI metadata for each subject/learning goal — icons, colors, gradients. */
export const SUBJECT_META = {
  aptitude: {
    label: "Aptitude",
    icon: "🧠",
    description: "Logical reasoning & problem solving",
    gradient: "linear-gradient(135deg, #7c3aed, #a78bfa)",
    color: "#7c3aed",
    lightBg: "rgba(124, 58, 237, 0.06)",
  },
  coding: {
    label: "Coding",
    icon: "💻",
    description: "Programming concepts & DSA",
    gradient: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
    color: "#0ea5e9",
    lightBg: "rgba(14, 165, 233, 0.06)",
  },
  mathematics: {
    label: "Mathematics",
    icon: "📐",
    description: "Calculus, algebra & geometry",
    gradient: "linear-gradient(135deg, #f59e0b, #fbbf24)",
    color: "#f59e0b",
    lightBg: "rgba(245, 158, 11, 0.06)",
  },
  placement: {
    label: "Placement Prep",
    icon: "🚀",
    description: "Interview readiness & core CS",
    gradient: "linear-gradient(135deg, #10b981, #34d399)",
    color: "#10b981",
    lightBg: "rgba(16, 185, 129, 0.06)",
  },
};

export const DIFFICULTY_LEVELS = ["easy", "medium", "hard"];

export const MISTAKE_TYPES = [
  { id: "conceptual", label: "Conceptual", description: "Fundamental misunderstanding of the concept" },
  { id: "careless", label: "Careless", description: "Knew the answer but made a silly mistake" },
  { id: "knowledge_gap", label: "Knowledge Gap", description: "Haven't learned this topic yet" },
  { id: "misread", label: "Misread", description: "Misread the question or answer options" },
];

export const CONFIDENCE_LEVELS = [
  { value: 1, label: "Very Unsure" },
  { value: 2, label: "Unsure" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Confident" },
  { value: 5, label: "Very Confident" },
];

export const RESOURCE_TYPES = [
  { id: "quiz", label: "Quiz", icon: "📝" },
  { id: "video", label: "Video", icon: "🎬" },
  { id: "article", label: "Article", icon: "📖" },
  { id: "practice", label: "Practice", icon: "🏋️" },
];
