"""Retrieval orchestration for locally persisted emergency knowledge."""

from app.rag.embedder import TextEmbedder
from app.rag.vector_store import VectorStore
from app.config import MIN_RETRIEVAL_SIMILARITY


class Retriever:
    def __init__(self, vector_store=None, embedder=None):
        self.vector_store = vector_store if vector_store is not None else VectorStore()
        self.embedder = embedder

    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:
        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")
        if top_k <= 0:
            raise ValueError("top_k must be greater than zero.")
        # Avoid a model download/load for an empty local knowledge store.
        if self.vector_store.count() == 0:
            return []
        if self.embedder is None:
            self.embedder = TextEmbedder()
        query_embedding = self.embedder.embed_texts([query.strip()])[0]
        results = self.vector_store.search(query_embedding, n_results=top_k)
        return [
            result for result in results
            if result.get("similarity", -1.0) >= MIN_RETRIEVAL_SIMILARITY
        ]
