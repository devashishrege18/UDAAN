/**
 * UDAAN — Shared utility functions.
 */

/**
 * Format a score as a percentage string.
 */
export function formatPercentage(score, total) {
  if (total === 0) return "0%";
  return `${Math.round((score / total) * 100)}%`;
}

/**
 * Return a human-readable "time ago" string.
 */
export function timeAgo(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/**
 * Clamp a value within a min-max range.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Generate a simple unique ID (for client-side use only).
 */
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}
