
from pathlib import Path

from app.rag.document_loader import load_document
from app.rag.text_cleaner import clean_text
from app.rag.chunker import chunk_documents
from app.rag.embedder import TextEmbedder
from app.rag.vector_store import VectorStore


PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"

MAX_TOKENS = 160
OVERLAP_TOKENS = 20


def main():
    print("\nSURAKSHAAI DOCUMENT INGESTION")
    print("=" * 55)

    documents = []

    # STEP 1: Load and clean documents
    for file_path in RAW_DATA_DIR.rglob("*"):
        if not file_path.is_file():
            continue

        if file_path.suffix.lower() not in {".pdf", ".docx", ".txt"}:
            continue

        print(f"Loading: {file_path.name}")

        extracted = load_document(file_path)

        for item in extracted:
            cleaned = clean_text(item["text"])

            if cleaned:
                documents.append({
                    "text": cleaned,
                    "metadata": item["metadata"]
                })

    print("\nDocuments/pages loaded:", len(documents))

    if not documents:
        print("No documents available for ingestion.")
        return

    # STEP 2: Load embedding model
    print("\nLoading embedding model...")

    embedder = TextEmbedder()

    # STEP 3: Generate token-aware chunks
    print("\nGenerating chunks...")

    chunks = chunk_documents(
        documents,
        tokenizer=embedder.model.tokenizer,
        max_tokens=MAX_TOKENS,
        overlap_tokens=OVERLAP_TOKENS
    )

    print("Total chunks:", len(chunks))

    # STEP 4: Validate token limits
    texts = [chunk["text"] for chunk in chunks]

    token_counts = embedder.count_tokens(texts)

    oversized = [
        count for count in token_counts
        if count > embedder.model.max_seq_length
    ]

    if oversized:
        raise ValueError(
            f"{len(oversized)} chunks exceed the model token limit."
        )

    print("Token validation: PASSED")

    # STEP 5: Generate embeddings
    print("\nGenerating embeddings...")

    embeddings = embedder.embed_texts(texts)

    # STEP 6: Store in ChromaDB
    print("\nConnecting to ChromaDB...")

    vector_store = VectorStore()

    vector_store.reset()
    print("Existing collection cleared. Rebuilding database...")

    stored = vector_store.add_chunks(
        chunks,
        embeddings
    )

    print("\n" + "=" * 55)
    print("INGESTION COMPLETED")
    print("=" * 55)
    print("Pages/sections processed:", len(documents))
    print("Chunks processed:", len(chunks))
    print("Chunks upserted:", stored)
    print("Total chunks in database:", vector_store.count())


if __name__ == "__main__":
    main()
