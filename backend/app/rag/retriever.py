
"""Retrieval orchestration with optional adjacent-chunk context expansion."""

from app.rag.embedder import TextEmbedder
from app.rag.reranker import Reranker
from app.rag.vector_store import VectorStore
from app.config import MIN_RETRIEVAL_SIMILARITY


class Retriever:
    def __init__(
        self,
        vector_store=None,
        embedder=None,
        reranker=None,
    ):
        self.vector_store = (
            vector_store if vector_store is not None else VectorStore()
        )
        self.embedder = embedder
        self.reranker = reranker

    def _expand_candidates(
        self,
        candidates: list[dict],
        window: int = 1,
    ) -> list[dict]:
        """Add neighbouring chunks from the same source and page."""

        source_cache = {}
        expanded = []
        seen_contexts = set()

        for candidate in candidates:
            metadata = candidate.get("metadata", {})

            source = metadata.get("source")
            page = metadata.get("page")
            chunk_index = metadata.get("chunk_index")

            if source is None or not isinstance(chunk_index, int):
                expanded.append(candidate)
                continue

            if source not in source_cache:
                source_cache[source] = (
                    self.vector_store.get_chunks_by_source(source)
                )

            source_chunks = source_cache[source]

            neighbours = [
                chunk
                for chunk in source_chunks
                if (
                    chunk["metadata"].get("page") == page
                    and isinstance(
                        chunk["metadata"].get("chunk_index"),
                        int,
                    )
                    and abs(
                        chunk["metadata"]["chunk_index"] - chunk_index
                    ) <= window
                )
            ]

            neighbours.sort(
                key=lambda item: item["metadata"]["chunk_index"]
            )

            if not neighbours:
                expanded.append(candidate)
                continue

            context_indices = tuple(
                item["metadata"]["chunk_index"]
                for item in neighbours
            )

            context_key = (source, page, context_indices)

            if context_key in seen_contexts:
                continue

            seen_contexts.add(context_key)

            combined_text = "\n\n".join(
                item["text"] for item in neighbours
            )

            expanded.append({
                **candidate,
                "text": combined_text,
                "metadata": {
                    **metadata,
                    "context_expanded": len(neighbours) > 1,
                    "context_chunk_indices": list(context_indices),
                },
            })

        return expanded

    def retrieve(
        self,
        query: str,
        top_k: int = 5,
        expand_context: bool = False,
        context_window: int = 1,
    ) -> list[dict]:
        """Retrieve and rerank relevant emergency knowledge chunks."""

        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if top_k <= 0:
            raise ValueError("top_k must be greater than zero.")

        if context_window < 0:
            raise ValueError("context_window cannot be negative.")

        if self.vector_store.count() == 0:
            return []

        if self.embedder is None:
            self.embedder = TextEmbedder()

        query = query.strip()

        query_embedding = self.embedder.embed_texts([query])[0]

        candidate_k = max(top_k * 3, 10)

        candidates = self.vector_store.search(
            query_embedding,
            n_results=candidate_k,
        )

        relevant_candidates = [
            result
            for result in candidates
            if result.get("similarity", -1.0)
            >= MIN_RETRIEVAL_SIMILARITY
        ]

        if not relevant_candidates:
            return []

        if expand_context:
            relevant_candidates = self._expand_candidates(
                relevant_candidates,
                window=context_window,
            )

        if self.reranker is None:
            self.reranker = Reranker()

        reranked_results = self.reranker.rerank(
            query,
            relevant_candidates,
        )

        return reranked_results[:top_k]
