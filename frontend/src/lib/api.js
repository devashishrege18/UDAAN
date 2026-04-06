/**
 * UDAAN — Centralized API client for FastAPI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  };

  const res = await fetch(url, config);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `API Error: ${res.status}`);
  }
  return res.json();
}

// ── Quiz Engine ─────────────────────────────────────────────────
export const quizAPI = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/quiz${query ? `?${query}` : ""}`);
  },
  get: (id) => request(`/quiz/${id}`),
  create: (data) => request("/quiz", { method: "POST", body: JSON.stringify(data) }),
  submit: (id, data) => request(`/quiz/${id}/submit`, { method: "POST", body: JSON.stringify(data) }),
  generate: (params) => {
    const query = new URLSearchParams(params).toString();
    return request(`/quiz/generate?${query}`);
  },
};

// ── Confidence ──────────────────────────────────────────────────
export const confidenceAPI = {
  record: (data) => request("/confidence", { method: "POST", body: JSON.stringify(data) }),
  getByLearner: (learnerId) => request(`/confidence/learner/${learnerId}`),
  getSummary: (learnerId) => request(`/confidence/learner/${learnerId}/summary`),
};

// ── Mistakes ────────────────────────────────────────────────────
export const mistakesAPI = {
  record: (data) => request("/mistakes", { method: "POST", body: JSON.stringify(data) }),
  getByLearner: (learnerId, limit = 50) => request(`/mistakes/learner/${learnerId}?limit=${limit}`),
  getAnalysis: (learnerId) => request(`/mistakes/learner/${learnerId}/analysis`),

  /** Lightweight rule-based classification */
  classify: (data) =>
    request("/mistakes/classify", { method: "POST", body: JSON.stringify(data) }),

  /** Batch classification */
  classifyBatch: (data) =>
    request("/mistakes/classify/batch", { method: "POST", body: JSON.stringify(data) }),

  /** LLM-powered explanation from a classification label */
  explain: (data) =>
    request("/mistakes/explain", { method: "POST", body: JSON.stringify(data) }),

  /** Batch explanations */
  explainBatch: (data) =>
    request("/mistakes/explain/batch", { method: "POST", body: JSON.stringify(data) }),
};

// ── Recommendations ─────────────────────────────────────────────
export const recommendationsAPI = {
  create: (data) => request("/recommendations", { method: "POST", body: JSON.stringify(data) }),
  getBundle: (learnerId) => request(`/recommendations/learner/${learnerId}`),
  generate: (learnerId) => request(`/recommendations/learner/${learnerId}/generate`, { method: "POST" }),
  markCompleted: (id) => request(`/recommendations/${id}/complete`, { method: "PATCH" }),
};

// ── Explanations ────────────────────────────────────────────────
export const explanationsAPI = {
  generate: (data) => request("/explanations/generate", { method: "POST", body: JSON.stringify(data) }),
  get: (questionId) => request(`/explanations/question/${questionId}`),
};

// ── History ─────────────────────────────────────────────────────
export const historyAPI = {
  getOverview: (learnerId) => request(`/history/learner/${learnerId}`),
  getRecent: (learnerId, limit = 10) => request(`/history/learner/${learnerId}/recent?limit=${limit}`),
  getTopicStats: (learnerId, topic) => request(`/history/learner/${learnerId}/topic/${topic}`),
  getStreak: (learnerId) => request(`/history/learner/${learnerId}/streak`),
};

// ── Learner Memory (Vector DB) ──────────────────────────────────
export const memoryAPI = {
  storeMistake: (data) =>
    request("/memory/store/mistake", { method: "POST", body: JSON.stringify(data) }),
  storeConfidence: (data) =>
    request("/memory/store/confidence", { method: "POST", body: JSON.stringify(data) }),
  storeWeakness: (data) =>
    request("/memory/store/weakness", { method: "POST", body: JSON.stringify(data) }),
  storeExplanation: (data) =>
    request("/memory/store/explanation", { method: "POST", body: JSON.stringify(data) }),
  search: (data) =>
    request("/memory/search", { method: "POST", body: JSON.stringify(data) }),
  getProfile: (learnerId) => request(`/memory/learner/${learnerId}`),
  getSimilar: (learnerId, topic) => request(`/memory/learner/${learnerId}/similar/${topic}`),
  health: () => request("/memory/health"),
};
