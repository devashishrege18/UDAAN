"""
Vector Store — ChromaDB wrapper for UDAAN's learner memory.

Provides a singleton ChromaDB client with persistent storage and
pre-configured collections for each memory type:
  - mistake_classifications: past mistake labels + context
  - confidence_history:      confidence entries over time
  - topic_weaknesses:        topic-level weakness signals
  - explanation_outputs:      generated explanations

ChromaDB runs embedded (no external server), uses its default
embedding function (all-MiniLM-L6-v2) for semantic similarity.
"""
from __future__ import annotations

import logging
import os
from typing import Optional

import chromadb
from chromadb.config import Settings as ChromaSettings

from app.config import settings

logger = logging.getLogger(__name__)

# ── Persistent storage path ─────────────────────────────────────────
_CHROMA_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "chroma_data",
)

# ── Collection names ────────────────────────────────────────────────
COLLECTION_MISTAKES = "mistake_classifications"
COLLECTION_CONFIDENCE = "confidence_history"
COLLECTION_WEAKNESSES = "topic_weaknesses"
COLLECTION_EXPLANATIONS = "explanation_outputs"

ALL_COLLECTIONS = [
    COLLECTION_MISTAKES,
    COLLECTION_CONFIDENCE,
    COLLECTION_WEAKNESSES,
    COLLECTION_EXPLANATIONS,
]


class VectorStore:
    """
    Singleton wrapper around ChromaDB.

    Usage:
        store = VectorStore.get_instance()
        collection = store.get_collection("mistake_classifications")
    """

    _instance: Optional[VectorStore] = None
    _client: Optional[chromadb.ClientAPI] = None

    def __init__(self):
        raise RuntimeError("Use VectorStore.get_instance()")

    @classmethod
    def get_instance(cls) -> VectorStore:
        """Get or create the singleton VectorStore."""
        if cls._instance is None:
            instance = object.__new__(cls)
            instance._init_client()
            cls._instance = instance
        return cls._instance

    def _init_client(self):
        """Initialize the ChromaDB client with persistent storage."""
        os.makedirs(_CHROMA_DIR, exist_ok=True)
        self._client = chromadb.PersistentClient(path=_CHROMA_DIR)
        logger.info("ChromaDB initialized at %s", _CHROMA_DIR)

        # Pre-create all collections
        for name in ALL_COLLECTIONS:
            self._client.get_or_create_collection(
                name=name,
                metadata={"hnsw:space": "cosine"},  # cosine similarity
            )
            logger.info("Collection ready: %s", name)

    @property
    def client(self) -> chromadb.ClientAPI:
        return self._client

    def get_collection(self, name: str) -> chromadb.Collection:
        """Get a collection by name."""
        return self._client.get_or_create_collection(
            name=name,
            metadata={"hnsw:space": "cosine"},
        )

    def health(self) -> dict:
        """Return health info about the vector store."""
        collections = {}
        for name in ALL_COLLECTIONS:
            col = self.get_collection(name)
            collections[name] = col.count()

        return {
            "status": "ok",
            "store": "chromadb",
            "path": _CHROMA_DIR,
            "collections": collections,
            "total_vectors": sum(collections.values()),
        }

    def reset_collection(self, name: str):
        """Delete and recreate a collection (for testing)."""
        self._client.delete_collection(name)
        self._client.get_or_create_collection(
            name=name,
            metadata={"hnsw:space": "cosine"},
        )
