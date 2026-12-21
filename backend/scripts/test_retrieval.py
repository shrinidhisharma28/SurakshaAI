
"""Evaluate SurakshaAI retrieval using predefined emergency queries."""

import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]

if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.rag.retriever import Retriever


TEST_QUERIES = [
    "There is a fire nearby.",
    "What should I do if my clothes catch fire?",
    "How should I safely evacuate a building during a fire?",
    "What should I do if I am trapped inside a burning building?",
    "What should I do if someone collapses due to extreme heat?",
]


def main():
    retriever = Retriever()

    print("\nSURAKSHAAI RETRIEVAL EVALUATION")
    print("=" * 70)

    for index, query in enumerate(TEST_QUERIES, start=1):
        print(f"\nTEST {index}: {query}")
        print("-" * 70)

        results = retriever.retrieve(query, top_k=5)

        if not results:
            print("No relevant results found.")
            continue

        for rank, result in enumerate(results, start=1):
            metadata = result.get("metadata", {})

            print(f"\nRank: {rank}")
            print(f"Source: {metadata.get('source', 'Unknown')}")
            print(f"Page: {metadata.get('page', 'Unknown')}")
            print(f"Cosine similarity: {result.get('similarity', 0):.4f}")
            print(f"Rerank score: {result.get('rerank_score', 0):.4f}")
            print(f"Content:\n{result.get('text', '')}")


if __name__ == "__main__":
    main()
