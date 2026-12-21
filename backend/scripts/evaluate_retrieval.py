
"""Compare baseline retrieval against adjacent-chunk expansion."""

import time

from app.rag.retriever import Retriever


TEST_QUERIES = [
    "There is a fire nearby.",
    "My clothes caught fire. What should I do?",
    "How do I evacuate a building during a fire?",
    "I am trapped inside a burning building.",
    "Someone collapsed due to extreme heat. What should I do?",
]


def print_results(results):
    print(f"Results retrieved: {len(results)}")

    for rank, result in enumerate(results, start=1):
        metadata = result.get("metadata", {})

        print(f"\nRank: {rank}")
        print(f"Source: {metadata.get('source', 'Unknown')}")
        print(f"Page: {metadata.get('page', 'Unknown')}")
        print(f"Chunk: {metadata.get('chunk_index', 'Unknown')}")
        print(f"Similarity: {result.get('similarity', 0):.4f}")
        print(f"Rerank score: {result.get('rerank_score', 0):.4f}")
        print(f"Context expanded: {metadata.get('context_expanded', False)}")
        print(f"Context chunks: {metadata.get('context_chunk_indices', [])}")
        print(f"Content:\n{result.get('text', '')}")


def evaluate_retrieval(top_k: int = 5):
    retriever = Retriever()

    if retriever.vector_store.count() == 0:
        print("No documents found in the vector database.")
        return

    print("\nSURAKSHAAI RETRIEVAL COMPARISON")
    print("=" * 80)

    for index, query in enumerate(TEST_QUERIES, start=1):
        print(f"\nQUERY {index}: {query}")
        print("=" * 80)

        # Baseline retrieval
        print("\n[BASELINE RETRIEVAL]")
        start_time = time.perf_counter()

        baseline_results = retriever.retrieve(
            query=query,
            top_k=top_k,
            expand_context=False,
        )

        baseline_time = time.perf_counter() - start_time

        print(f"Retrieval time: {baseline_time:.3f} seconds")
        print_results(baseline_results)

        # Adjacent-chunk expansion
        print("\n[EXPANDED RETRIEVAL]")
        start_time = time.perf_counter()

        expanded_results = retriever.retrieve(
            query=query,
            top_k=top_k,
            expand_context=True,
            context_window=1,
        )

        expanded_time = time.perf_counter() - start_time

        print(f"Retrieval time: {expanded_time:.3f} seconds")
        print_results(expanded_results)

        print("\n[COMPARISON]")
        print(f"Baseline results: {len(baseline_results)}")
        print(f"Expanded results: {len(expanded_results)}")
        print(f"Baseline time: {baseline_time:.3f} seconds")
        print(f"Expanded time: {expanded_time:.3f} seconds")

    print("\n" + "=" * 80)
    print("COMPARISON COMPLETED")


if __name__ == "__main__":
    evaluate_retrieval()
