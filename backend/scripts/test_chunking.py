
from pathlib import Path

from app.rag.document_loader import load_document
from app.rag.text_cleaner import clean_text
from app.rag.chunker import chunk_documents
from app.rag.embedder import TextEmbedder

PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"

CHUNK_SIZE = 1000
CHUNK_OVERLAP = 150


def main():
    supported_extensions = {".pdf", ".docx", ".txt"}

    files = [
        path
        for path in RAW_DATA_DIR.rglob("*")
        if path.is_file()
        and path.suffix.lower() in supported_extensions
    ]

    if not files:
        print("No supported documents found.")
        return

    total_chunks = 0
    total_errors = 0

    for file_path in files:
        print("\n" + "=" * 65)
        print(f"FILE: {file_path.name}")
        print("=" * 65)

        try:
            extracted_documents = load_document(file_path)

            cleaned_documents = []

            for item in extracted_documents:
                cleaned_text = clean_text(item["text"])

                if cleaned_text:
                    cleaned_documents.append({
                        "text": cleaned_text,
                        "metadata": item["metadata"]
                    })
            embedder = TextEmbedder()

            chunks = chunk_documents(
                cleaned_documents,
                tokenizer=embedder.model.tokenizer,
                max_tokens=240,
                overlap_tokens=30
            )  

            token_counts = embedder.count_tokens(
                [chunk["text"] for chunk in chunks]
            )

            print("Largest chunk token count:", max(token_counts, default=0))
            print("Chunks exceeding model limit:", sum(
                count > embedder.model.max_seq_length
                for count in token_counts
            ))

            for chunk in chunks[:3]:
                print("\n" + "-" * 50)
                print("Metadata:", chunk["metadata"])
                print("Characters:", len(chunk["text"]))
                print("Preview:")
                print(chunk["text"][:500])

            oversized = [
                chunk for chunk in chunks
                if len(chunk["text"]) > CHUNK_SIZE
            ]

            if oversized:
                print("\nWARNING: Oversized chunks detected:",
                      len(oversized))
            else:
                print("\nChunk size validation: PASSED")

        except Exception as error:
            total_errors += 1
            print("ERROR:", error)

    print("\n" + "=" * 65)
    print("CHUNKING SUMMARY")
    print("=" * 65)
    print("Files discovered:", len(files))
    print("Total chunks generated:", total_chunks)
    print("Files with errors:", total_errors)


if __name__ == "__main__":
    main()
