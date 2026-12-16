
from pathlib import Path

from app.rag.document_loader import load_document
from app.rag.text_cleaner import clean_text


# Project root: SurakshaAI/
PROJECT_ROOT = Path(__file__).resolve().parents[2]

# Raw document directory
RAW_DATA_DIR = PROJECT_ROOT / "data" / "raw"


def main():
    supported_files = []

    for file_path in RAW_DATA_DIR.rglob("*"):
        if file_path.is_file() and file_path.suffix.lower() in {
            ".pdf", ".docx", ".txt"
        }:
            supported_files.append(file_path)

    if not supported_files:
        print("No supported documents found.")
        return

    total_pages_or_sections = 0

    for file_path in supported_files:
        print("\n" + "=" * 60)
        print(f"FILE: {file_path.name}")
        print("=" * 60)

        try:
            extracted_documents = load_document(file_path)

            for item in extracted_documents:
                cleaned_text = clean_text(item["text"])

                if not cleaned_text:
                    continue

                total_pages_or_sections += 1

                print("\nMetadata:", item["metadata"])
                print("Extracted characters:", len(cleaned_text))
                print("\nTEXT PREVIEW:")
                print(cleaned_text[:1000])

        except Exception as error:
            print(f"ERROR loading {file_path.name}: {error}")

    print("\n" + "=" * 60)
    print("DOCUMENT LOADING SUMMARY")
    print("=" * 60)
    print("Files discovered:", len(supported_files))
    print("Pages/sections extracted:", total_pages_or_sections)


if __name__ == "__main__":
    main()
