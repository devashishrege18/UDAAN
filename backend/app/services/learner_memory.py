"""
Learner Memory Service — stores and retrieves learner patterns
using ChromaDB vector embeddings for semantic similarity search.

Architecture:
  ┌────────────┐    ┌─────────────────┐    ┌──────────────────┐
  │  Store API  │───▶│ LearnerMemory   │───▶│ ChromaDB         │
  │  Query API  │◀──│ Service         │◀──│ (4 collections)  │
  └────────────┘    └─────────────────┘    └──────────────────┘

Each memory entry is stored as:
  - document: natural-language text (embedded automatically by ChromaDB)
  - metadata: structured fields (learner_id, topic, label, etc.)
  - id: unique identifier

Semantic queries find similar past experiences by embedding the
query text and doing cosine similarity search against stored memories.
"""
from __future__ import annotations

import uuid
import logging
from datetime import datetime, timezone
from collections import Counter
from typing import Optional

from app.services.vector_store import (
    VectorStore,
    COLLECTION_MISTAKES,
    COLLECTION_CONFIDENCE,
    COLLECTION_WEAKNESSES,
    COLLECTION_EXPLANATIONS,
    ALL_COLLECTIONS,
)
from app.schemas.memory import (
    StoreMistakeMemory,
    StoreConfidenceMemory,
    StoreWeaknessMemory,
    StoreExplanationMemory,
    SemanticQuery,
    MemoryEntry,
    MemorySearchResult,
    LearnerMemoryProfile,
    StoreResponse,
    MemoryType,
)

logger = logging.getLogger(__name__)


def _uid() -> str:
    return str(uuid.uuid4())


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class LearnerMemoryService:
    """
    Manages learner memory across 4 ChromaDB collections.

    Stores natural-language descriptions of learner events and retrieves
    semantically similar past experiences for pattern-aware recommendations.
    """

    def __init__(self):
        self._store = VectorStore.get_instance()

    # ═══════════════════════════════════════════════════════════════════
    #  STORE operations
    # ═══════════════════════════════════════════════════════════════════

    def store_mistake(self, req: StoreMistakeMemory) -> StoreResponse:
        """Store a mistake classification into vector memory."""
        col = self._store.get_collection(COLLECTION_MISTAKES)
        entry_id = _uid()

        # Build a rich natural-language document for embedding
        doc = (
            f"Learner made a {req.label.replace('_', ' ')} mistake "
            f"on the topic of {req.topic}. "
            f"Confidence was {req.confidence}, "
            f"response time was {req.response_time_seconds:.1f} seconds."
        )
        if req.explanation_snippet:
            doc += f" Explanation: {req.explanation_snippet}"

        col.add(
            ids=[entry_id],
            documents=[doc],
            metadatas=[{
                "learner_id": req.learner_id,
                "topic": req.topic,
                "label": req.label,
                "confidence": req.confidence,
                "response_time": str(req.response_time_seconds),
                "question_id": req.question_id or "",
                "stored_at": _now_iso(),
                "memory_type": "mistake",
            }],
        )

        return StoreResponse(
            id=entry_id,
            memory_type="mistake",
            learner_id=req.learner_id,
        )

    def store_confidence(self, req: StoreConfidenceMemory) -> StoreResponse:
        """Store a confidence signal into vector memory."""
        col = self._store.get_collection(COLLECTION_CONFIDENCE)
        entry_id = _uid()

        correct_str = "correctly" if req.was_correct else "incorrectly"
        doc = (
            f"Learner answered {correct_str} on {req.topic} "
            f"with {req.confidence_level} confidence."
        )

        col.add(
            ids=[entry_id],
            documents=[doc],
            metadatas=[{
                "learner_id": req.learner_id,
                "topic": req.topic,
                "confidence_level": req.confidence_level,
                "was_correct": str(req.was_correct),
                "question_id": req.question_id or "",
                "stored_at": _now_iso(),
                "memory_type": "confidence",
            }],
        )

        return StoreResponse(
            id=entry_id,
            memory_type="confidence",
            learner_id=req.learner_id,
        )

    def store_weakness(self, req: StoreWeaknessMemory) -> StoreResponse:
        """Store a topic weakness signal into vector memory."""
        col = self._store.get_collection(COLLECTION_WEAKNESSES)
        entry_id = _uid()

        doc = (
            f"Learner has a {req.severity} severity {req.weakness_type} "
            f"weakness in {req.topic}."
        )
        if req.evidence:
            doc += f" Evidence: {req.evidence}"

        col.add(
            ids=[entry_id],
            documents=[doc],
            metadatas=[{
                "learner_id": req.learner_id,
                "topic": req.topic,
                "weakness_type": req.weakness_type,
                "severity": req.severity,
                "stored_at": _now_iso(),
                "memory_type": "weakness",
            }],
        )

        return StoreResponse(
            id=entry_id,
            memory_type="weakness",
            learner_id=req.learner_id,
        )

    def store_explanation(self, req: StoreExplanationMemory) -> StoreResponse:
        """Store a generated explanation into vector memory."""
        col = self._store.get_collection(COLLECTION_EXPLANATIONS)
        entry_id = _uid()

        doc = (
            f"Explanation for {req.label.replace('_', ' ')} on {req.topic}: "
            f"{req.explanation_text}"
        )

        col.add(
            ids=[entry_id],
            documents=[doc],
            metadatas=[{
                "learner_id": req.learner_id,
                "topic": req.topic,
                "label": req.label,
                "tone": req.tone,
                "stored_at": _now_iso(),
                "memory_type": "explanation",
            }],
        )

        return StoreResponse(
            id=entry_id,
            memory_type="explanation",
            learner_id=req.learner_id,
        )

    # ═══════════════════════════════════════════════════════════════════
    #  QUERY operations
    # ═══════════════════════════════════════════════════════════════════

    def search(self, req: SemanticQuery) -> MemorySearchResult:
        """
        Semantic search across learner memories.

        If memory_type is specified, searches only that collection.
        Otherwise, searches all collections and merges results.
        """
        if req.memory_type:
            collection_map = {
                MemoryType.mistake: COLLECTION_MISTAKES,
                MemoryType.confidence: COLLECTION_CONFIDENCE,
                MemoryType.weakness: COLLECTION_WEAKNESSES,
                MemoryType.explanation: COLLECTION_EXPLANATIONS,
            }
            collections = [collection_map[req.memory_type]]
        else:
            collections = ALL_COLLECTIONS

        all_results: list[MemoryEntry] = []

        for col_name in collections:
            col = self._store.get_collection(col_name)

            # Skip empty collections
            if col.count() == 0:
                continue

            # Query with learner_id filter
            try:
                results = col.query(
                    query_texts=[req.query_text],
                    n_results=min(req.top_k, col.count()),
                    where={"learner_id": req.learner_id},
                )
            except Exception:
                # If no documents match the filter, skip
                continue

            if results and results["ids"] and results["ids"][0]:
                for i, doc_id in enumerate(results["ids"][0]):
                    all_results.append(MemoryEntry(
                        id=doc_id,
                        memory_type=col_name,
                        content=results["documents"][0][i] if results["documents"] else "",
                        metadata=results["metadatas"][0][i] if results["metadatas"] else {},
                        distance=results["distances"][0][i] if results["distances"] else None,
                    ))

        # Sort by distance (lower = more similar) and take top_k
        all_results.sort(key=lambda x: x.distance if x.distance is not None else float("inf"))
        all_results = all_results[:req.top_k]

        return MemorySearchResult(
            learner_id=req.learner_id,
            query=req.query_text,
            total_results=len(all_results),
            results=all_results,
        )

    def get_similar_mistakes(
        self, learner_id: str, topic: str, top_k: int = 5
    ) -> list[MemoryEntry]:
        """Find past mistakes similar to a given topic — used by the recommendation engine."""
        result = self.search(SemanticQuery(
            learner_id=learner_id,
            query_text=f"mistakes in {topic}",
            memory_type=MemoryType.mistake,
            top_k=top_k,
        ))
        return result.results

    def get_topic_history(
        self, learner_id: str, topic: str, top_k: int = 10
    ) -> list[MemoryEntry]:
        """Get all memory types related to a topic — cross-collection search."""
        result = self.search(SemanticQuery(
            learner_id=learner_id,
            query_text=topic,
            top_k=top_k,
        ))
        return result.results

    # ═══════════════════════════════════════════════════════════════════
    #  PROFILE — aggregate learner memory profile
    # ═══════════════════════════════════════════════════════════════════

    def get_profile(self, learner_id: str) -> LearnerMemoryProfile:
        """Build a full memory profile for a learner across all collections."""
        counts = {}
        all_topics = []
        all_labels = []

        for col_name in ALL_COLLECTIONS:
            col = self._store.get_collection(col_name)
            try:
                # Get all entries for this learner
                results = col.get(
                    where={"learner_id": learner_id},
                )
                count = len(results["ids"]) if results["ids"] else 0
                counts[col_name] = count

                # Extract topics and labels from metadata
                if results["metadatas"]:
                    for meta in results["metadatas"]:
                        if meta.get("topic"):
                            all_topics.append(meta["topic"])
                        if meta.get("label"):
                            all_labels.append(meta["label"])
            except Exception:
                counts[col_name] = 0

        total = sum(counts.values())

        # Recent topics (deduplicated, last seen first)
        seen = set()
        recent_topics = []
        for t in reversed(all_topics):
            if t not in seen:
                seen.add(t)
                recent_topics.append(t)
            if len(recent_topics) >= 5:
                break

        # Dominant mistake type
        label_counts = Counter(all_labels)
        dominant = label_counts.most_common(1)[0][0] if label_counts else ""

        # Pattern summary
        if total == 0:
            summary = "No learner memory recorded yet."
        else:
            parts = []
            if counts.get(COLLECTION_MISTAKES, 0) > 0:
                parts.append(
                    f"{counts[COLLECTION_MISTAKES]} mistake(s) recorded, "
                    f"most common type: {dominant or 'N/A'}"
                )
            if counts.get(COLLECTION_WEAKNESSES, 0) > 0:
                parts.append(
                    f"{counts[COLLECTION_WEAKNESSES]} weakness signal(s) detected"
                )
            if recent_topics:
                parts.append(f"Recent topics: {', '.join(recent_topics[:3])}")
            summary = ". ".join(parts) + "." if parts else "Memory data available."

        return LearnerMemoryProfile(
            learner_id=learner_id,
            total_memories=total,
            mistake_count=counts.get(COLLECTION_MISTAKES, 0),
            confidence_count=counts.get(COLLECTION_CONFIDENCE, 0),
            weakness_count=counts.get(COLLECTION_WEAKNESSES, 0),
            explanation_count=counts.get(COLLECTION_EXPLANATIONS, 0),
            recent_topics=recent_topics,
            dominant_mistake_type=dominant,
            pattern_summary=summary,
        )
