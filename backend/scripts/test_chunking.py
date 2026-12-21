
"""Test document chunking using the actual project document loader."""

from pathlib import Path

from app.rag.document_loader import load_document
from app.rag.text_cleaner import clean_text
from app.rag.chunker import chunk_documents
from app.rag.embedder import TextEmbedder


PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"

MAX_TOKENS = 240
OVERLAP_TOKENS = 30

SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def main():
    print("\nSURAKSHAAI CHUNKING TEST")
    print("=" * 60)

    # Discover source files.
    files = sorted(
        path for path in RAW_DATA_DIR.rglob("*")
        if path.is_file() and path.suffix.lower() in SUPPORTED_EXTENSIONS
    )

    if not files:
        print(f"No supported documents found in: {RAW_DATA_DIR}")
        return

    print(f"Source files found: {len(files)}")

    # Load documents using the existing loader.
    documents = []

    for file_path in files:
        print(f"Loading: {file_path.name}")

        loaded = load_document(
            file_path,
            source_root=RAW_DATA_DIR
        )

        for document in loaded:
            document["text"] = clean_text(document["text"])

            if document["text"]:
                documents.append(document)

    if not documents:
        print("No readable document content found.")
        return

    print(f"\nDocuments/pages loaded: {len(documents)}")

    # Initialize tokenizer.
    print("\nLoading embedding model and tokenizer...")
    embedder = TextEmbedder()
    tokenizer = embedder.model.tokenizer

    # Generate chunks.
    print("\nGenerating chunks...")

    chunks = chunk_documents(
        documents=documents,
        tokenizer=tokenizer,
        max_tokens=MAX_TOKENS,
        overlap_tokens=OVERLAP_TOKENS,
    )

    print(f"Total chunks generated: {len(chunks)}")

    # Validate token limits.
    print("\nVALIDATING CHUNK SIZES")
    print("-" * 60)

    failed = 0

    for index, chunk in enumerate(chunks):
        token_count = len(
            tokenizer.encode(
                chunk["text"],
                add_special_tokens=True
            )
        )

        if token_count > MAX_TOKENS:
            failed += 1
            print(
                f"ERROR: Chunk {index} has "
                f"{token_count} tokens."
            )

    if failed == 0:
        print("PASS: All chunks are within the token limit.")

    # Display sample chunks.
    print("\nSAMPLE CHUNKS")
    print("=" * 60)

    for index, chunk in enumerate(chunks[:10]):
        metadata = chunk["metadata"]

        token_count = len(
            tokenizer.encode(
                chunk["text"],
                add_special_tokens=True
            )
        )

        print(f"\nCHUNK {index + 1}")
        print(f"Source: {metadata.get('source', 'Unknown')}")
        print(f"Page: {metadata.get('page', 'N/A')}")
        print(f"Chunk index: {metadata.get('chunk_index')}")
        print(f"Token count: {token_count}")
        print("-" * 40)
        print(chunk["text"])
        print("-" * 40)

    print("\nTEST SUMMARY")
    print("=" * 60)
    print(f"Files discovered: {len(files)}")
    print(f"Documents/pages loaded: {len(documents)}")
    print(f"Chunks generated: {len(chunks)}")
    print(f"Validation failures: {failed}")

    if failed:
        raise SystemExit("Chunking test failed.")

    print("\nCHUNKING TEST PASSED")


if __name__ == "__main__":
    main()
