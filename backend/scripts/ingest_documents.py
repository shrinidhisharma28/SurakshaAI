"""Ingest PDF, DOCX, and TXT files into the configured local ChromaDB."""

import argparse
import sys
from pathlib import Path


BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.config import RAW_DATA_PATH
from app.rag.chunker import chunk_documents
from app.rag.document_loader import SUPPORTED_EXTENSIONS, load_document
from app.rag.embedder import TextEmbedder
from app.rag.text_cleaner import clean_text
from app.rag.vector_store import VectorStore


MAX_TOKENS = 160
OVERLAP_TOKENS = 20


def parse_args(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--source-dir",
        type=Path,
        default=RAW_DATA_PATH,
        help="Directory containing source documents (default: configured raw data path).",
    )
    parser.add_argument(
        "--reset",
        action="store_true",
        help="Delete and rebuild the Chroma collection before storing these documents.",
    )
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    source_dir = args.source_dir.expanduser().resolve()
    if not source_dir.is_dir():
        raise FileNotFoundError(f"Source directory does not exist: {source_dir}")

    print("\nSURAKSHAAI DOCUMENT INGESTION")
    print("=" * 55)
    documents = []
    paths = sorted(
        path for path in source_dir.rglob("*")
        if path.is_file() and path.suffix.lower() in SUPPORTED_EXTENSIONS
    )

    for file_path in paths:
        print(f"Loading: {file_path.relative_to(source_dir).as_posix()}")
        for item in load_document(file_path, source_root=source_dir):
            cleaned = clean_text(item["text"])
            if cleaned:
                documents.append({"text": cleaned, "metadata": item["metadata"]})

    print("\nDocuments/pages loaded:", len(documents))
    if not documents:
        print("No supported documents available for ingestion; database was not changed.")
        return 0

    print("\nLoading embedding model...")
    embedder = TextEmbedder()
    chunks = chunk_documents(
        documents,
        tokenizer=embedder.model.tokenizer,
        max_tokens=MAX_TOKENS,
        overlap_tokens=OVERLAP_TOKENS,
    )
    print("Total chunks:", len(chunks))

    texts = [chunk["text"] for chunk in chunks]
    token_counts = embedder.count_tokens(texts)
    oversized = [count for count in token_counts if count > embedder.model.max_seq_length]
    if oversized:
        raise ValueError(f"{len(oversized)} chunks exceed the model token limit.")
    print("Token validation: PASSED")

    print("\nGenerating embeddings...")
    embeddings = embedder.embed_texts(texts)
    vector_store = VectorStore()
    if args.reset:
        vector_store.reset()
        print("Existing collection cleared by explicit --reset option.")

    stored = vector_store.add_chunks(chunks, embeddings)
    print("\n" + "=" * 55)
    print("INGESTION COMPLETED")
    print("=" * 55)
    print("Pages/sections processed:", len(documents))
    print("Chunks processed:", len(chunks))
    print("Chunks upserted:", stored)
    print("Total chunks in database:", vector_store.count())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
