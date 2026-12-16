
from pathlib import Path

from app.rag.document_loader import load_document
from app.rag.text_cleaner import clean_text
from app.rag.chunker import chunk_documents
from app.rag.embedder import TextEmbedder


PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"

MAX_TOKENS = 240
OVERLAP_TOKENS = 30


def main():
    documents = []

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

    # Load the model and its tokenizer.
    embedder = TextEmbedder()

    # Generate token-aware chunks.
    chunks = chunk_documents(
        documents,
        tokenizer=embedder.model.tokenizer,
        max_tokens=MAX_TOKENS,
        overlap_tokens=OVERLAP_TOKENS
    )

    print("\nTotal chunks:", len(chunks))

    texts = [chunk["text"] for chunk in chunks]

    token_counts = embedder.count_tokens(texts)
    model_limit = embedder.model.max_seq_length

    oversized = [
        index for index, count in enumerate(token_counts)
        if count > model_limit
    ]

    print("\nTOKEN VALIDATION")
    print("Model token limit:", model_limit)
    print("Largest chunk token count:", max(token_counts, default=0))
    print("Chunks exceeding token limit:", len(oversized))

    if oversized:
        print("Oversized chunk indices:", oversized)
        print("Token validation: FAILED")
        return

    print("Token validation: PASSED")

    # Generate embeddings.
    embeddings = embedder.embed_texts(texts)

    print("\nEMBEDDING VALIDATION")
    print("Number of embeddings:", len(embeddings))
    print("Embedding dimensions:", embeddings.shape[1])
    print("Expected dimensions: 384")

    if len(embeddings) == len(chunks) and embeddings.shape[1] == 384:
        print("Embedding generation: PASSED")
    else:
        print("Embedding generation: FAILED")
        return

    print("\nSAMPLE CHUNKS")

    for chunk in chunks[:3]:
        print("\nMetadata:", chunk["metadata"])
        print("Text:", chunk["text"][:300])

    print("\nALL VALIDATIONS PASSED")


if __name__ == "__main__":
    main()
