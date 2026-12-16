
from pathlib import Path

import pymupdf as fitz
from docx import Document


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def load_pdf(file_path: Path) -> list[dict]:
    """Extract text from a PDF, keeping each page separate."""
    documents = []

    with fitz.open(file_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text")

            if text.strip():
                documents.append({
                    "text": text,
                    "metadata": {
                        "source": file_path.name,
                        "file_type": "pdf",
                        "page": page_number,
                    },
                })

    return documents


def load_docx(file_path: Path) -> list[dict]:
    """Extract paragraphs and tables from a DOCX file."""
    document = Document(file_path)

    sections = []

    for paragraph in document.paragraphs:
        text = paragraph.text.strip()
        if text:
            sections.append(text)

    for table in document.tables:
        for row in table.rows:
            cells = [cell.text.strip() for cell in row.cells]
            sections.append(" | ".join(cells))

    full_text = "\n".join(sections)

    if not full_text.strip():
        return []

    return [{
        "text": full_text,
        "metadata": {
            "source": file_path.name,
            "file_type": "docx",
        },
    }]


def load_txt(file_path: Path) -> list[dict]:
    """Extract text from a UTF-8 text file."""
    text = file_path.read_text(encoding="utf-8")

    if not text.strip():
        return []

    return [{
        "text": text,
        "metadata": {
            "source": file_path.name,
            "file_type": "txt",
        },
    }]


def load_document(file_path: Path) -> list[dict]:
    """Select the appropriate loader based on file extension."""
    extension = file_path.suffix.lower()

    if extension == ".pdf":
        return load_pdf(file_path)

    if extension == ".docx":
        return load_docx(file_path)

    if extension == ".txt":
        return load_txt(file_path)

    raise ValueError(f"Unsupported file format: {extension}")

