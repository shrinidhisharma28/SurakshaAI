
from app.rag.retriever import Retriever


def main():
    print("\nSURAKSHAAI RETRIEVAL TEST")
    print("=" * 65)

    retriever = Retriever()

    questions = [
        "What should I do if my clothes catch fire?",
        "How can I protect myself during a heatwave?",
        "What should I do immediately after discovering a building fire?"
    ]

    for question in questions:
        print("\n" + "=" * 65)
        print("QUESTION:", question)
        print("=" * 65)

        results = retriever.retrieve(
            query=question,
            top_k=3
        )

        if not results:
            print("No results found.")
            continue

        for index, result in enumerate(results, start=1):
            metadata = result["metadata"]

            print(f"\nRESULT {index}")
            print("-" * 50)
            print("Source:", metadata.get("source"))
            print("Page:", metadata.get("page"))
            print("Chunk:", metadata.get("chunk_index"))
            print("Cosine distance:", round(result["distance"], 4))
            print("Similarity (1 - distance):",
                  round(result["similarity"], 4))
            print("\nRetrieved text:")
            print(result["text"])


if __name__ == "__main__":
    main()
