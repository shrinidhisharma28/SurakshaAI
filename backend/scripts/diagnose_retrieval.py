
"""Diagnose candidate retrieval and reranking independently."""

from app.rag.embedder import TextEmbedder
from app.rag.reranker import Reranker
from app.rag.vector_store import VectorStore


TEST_QUERIES = [
    "My clothes caught fire. What should I do?",
    "Someone collapsed due to extreme heat. What should I do?",
    "I am trapped inside a burning building.",
]

CANDIDATE_K = 15


def diagnose():
    vector_store = VectorStore()

    if vector_store.count() == 0:
        print("No documents found in the vector database.")
        return

    embedder = TextEmbedder()
    reranker = Reranker()

    print("\nSURAKSHAAI RETRIEVAL DIAGNOSTICS")
    print("=" * 80)

    for query in TEST_QUERIES:
        print(f"\nQUERY: {query}")
        print("=" * 80)

        query_embedding = embedder.embed_texts([query])[0]

        candidates = vector_store.search(
            query_embedding,
            n_results=CANDIDATE_K,
        )

        print("\n--- VECTOR RETRIEVAL ORDER ---")

        for rank, result in enumerate(candidates, start=1):
            metadata = result.get("metadata", {})

            print(
                f"\nVector Rank: {rank}"
                f"\nSource: {metadata.get('source', 'Unknown')}"
                f"\nPage: {metadata.get('page', 'Unknown')}"
                f"\nChunk: {metadata.get('chunk_index', 'Unknown')}"
                f"\nSimilarity: {result.get('similarity', 0):.4f}"
                f"\nContent: {result.get('text', '')}"
            )

        reranked = reranker.rerank(query, candidates)

        print("\n--- RERANKING ORDER ---")

        for rank, result in enumerate(reranked, start=1):
            metadata = result.get("metadata", {})

            print(
                f"\nRerank Position: {rank}"
                f"\nSource: {metadata.get('source', 'Unknown')}"
                f"\nPage: {metadata.get('page', 'Unknown')}"
                f"\nChunk: {metadata.get('chunk_index', 'Unknown')}"
                f"\nSimilarity: {result.get('similarity', 0):.4f}"
                f"\nRerank Score: {result.get('rerank_score', 0):.4f}"
                f"\nContent: {result.get('text', '')}"
            )


if __name__ == "__main__":
    diagnose()
