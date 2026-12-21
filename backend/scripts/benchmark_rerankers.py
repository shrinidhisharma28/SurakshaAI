
"""Benchmark two cross-encoder rerankers on identical retrieval candidates."""

import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]

if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import MIN_RETRIEVAL_SIMILARITY
from app.rag.embedder import TextEmbedder
from app.rag.reranker import Reranker
from app.rag.vector_store import VectorStore


TEST_QUERIES = [
    "There is a fire nearby.",
    "What should I do if my clothes catch fire?",
    "How should I safely evacuate a building during a fire?",
    "What should I do if I am trapped inside a burning building?",
    "What should I do if someone collapses due to extreme heat?",
]

MODELS = {
    "Current: MiniLM": "cross-encoder/ms-marco-MiniLM-L-6-v2",
    "Alternative: BGE": "BAAI/bge-reranker-base",
}

TOP_K = 5
CANDIDATE_K = 15


def print_results(model_name, results):
    print(f"\n{'=' * 75}")
    print(f"MODEL: {model_name}")
    print("=" * 75)

    if not results:
        print("No relevant results found.")
        return

    for rank, result in enumerate(results[:TOP_K], start=1):
        metadata = result.get("metadata", {})

        print(f"\nRank: {rank}")
        print(f"Source: {metadata.get('source', 'Unknown')}")
        print(f"Page: {metadata.get('page', 'Unknown')}")
        print(f"Chunk: {metadata.get('chunk_index', 'Unknown')}")
        print(f"Cosine similarity: {result.get('similarity', 0):.4f}")
        print(f"Rerank score: {result.get('rerank_score', 0):.4f}")
        print(f"Content:\n{result.get('text', '')}")


def main():
    print("\nSURAKSHAAI RERANKER BENCHMARK")
    print("=" * 75)

    vector_store = VectorStore()

    if vector_store.count() == 0:
        print("ChromaDB collection is empty. Run document ingestion first.")
        return

    embedder = TextEmbedder()

    rerankers = {}

    for model_name, model_id in MODELS.items():
        print(f"\nLoading {model_name}: {model_id}")
        rerankers[model_name] = Reranker(model_name=model_id)

    for query_number, query in enumerate(TEST_QUERIES, start=1):
        print(f"\n\n{'#' * 75}")
        print(f"TEST {query_number}: {query}")
        print("#" * 75)

        query_embedding = embedder.embed_texts([query])[0]

        candidates = vector_store.search(
            query_embedding,
            n_results=CANDIDATE_K,
        )

        candidates = [
            result
            for result in candidates
            if result.get("similarity", -1.0)
            >= MIN_RETRIEVAL_SIMILARITY
        ]

        print(f"\nCandidate chunks available: {len(candidates)}")

        if not candidates:
            print("No candidates passed the similarity threshold.")
            continue

        for model_name, reranker in rerankers.items():
            results = reranker.rerank(query, candidates)
            print_results(model_name, results)


if __name__ == "__main__":
    main()
