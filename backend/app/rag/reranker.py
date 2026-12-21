
"""Configurable cross-encoder reranking for retrieved knowledge chunks."""

from sentence_transformers import CrossEncoder


DEFAULT_MODEL_NAME = "cross-encoder/ms-marco-MiniLM-L-6-v2"


class Reranker:
    def __init__(self, model=None, model_name: str = DEFAULT_MODEL_NAME):
        self.model = model if model is not None else CrossEncoder(
            model_name,
            device="cpu",
        )
        self.model_name = model_name

    def rerank(self, query: str, results: list[dict]) -> list[dict]:
        """Rerank retrieved chunks according to query-passage relevance."""
        if not results:
            return []

        pairs = [
            (query, result["text"])
            for result in results
        ]

        scores = self.model.predict(pairs)

        reranked = [
            {
                **result,
                "rerank_score": float(score),
            }
            for result, score in zip(results, scores)
        ]

        return sorted(
            reranked,
            key=lambda item: item["rerank_score"],
            reverse=True,
        )
