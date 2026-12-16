"""Load PDF, DOCX, and plain-text documents into text and metadata records."""

from pathlib import Path

import pymupdf
from docx import Document


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".txt"}


def _source_name(file_path: Path, source_root: Path | None) -> str:
    if source_root is not None:
        try:
            return file_path.resolve().relative_to(source_root.resolve()).as_posix()
        except ValueError:
            pass
    return file_path.name


def load_pdf(file_path: Path, source_root: Path | None = None) -> list[dict]:
    """Extract non-empty PDF pages separately, retaining one-based page numbers."""
    source = _source_name(file_path, source_root)
    documents = []
    with pymupdf.open(file_path) as pdf:
        for page_number, page in enumerate(pdf, start=1):
            text = page.get_text("text")
            if text.strip():
                documents.append({
                    "text": text,
                    "metadata": {
                        "source": source,
                        "file_type": "pdf",
                        "page": page_number,
                    },
                })
    return documents


def load_docx(file_path: Path, source_root: Path | None = None) -> list[dict]:
    """Extract paragraphs and table rows from a DOCX document."""
    document = Document(file_path)
    sections = [p.text.strip() for p in document.paragraphs if p.text.strip()]
    for table in document.tables:
        sections.extend(
            " | ".join(cell.text.strip() for cell in row.cells)
            for row in table.rows
        )
    text = "\n".join(sections).strip()
    if not text:
        return []
    return [{
        "text": text,
        "metadata": {
            "source": _source_name(file_path, source_root),
            "file_type": "docx",
        },
    }]


def load_txt(file_path: Path, source_root: Path | None = None) -> list[dict]:
    """Read a UTF-8 text file, accepting an optional UTF-8 BOM."""
    text = file_path.read_text(encoding="utf-8-sig").strip()
    if not text:
        return []
    return [{
        "text": text,
        "metadata": {
            "source": _source_name(file_path, source_root),
            "file_type": "txt",
        },
    }]


def load_document(file_path: Path, source_root: Path | None = None) -> list[dict]:
    """Dispatch to the loader for a supported file extension."""
    extension = file_path.suffix.lower()
    if extension not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file format: {extension or '(none)'}")
    if not file_path.is_file():
        raise FileNotFoundError(file_path)
    if extension == ".pdf":
        return load_pdf(file_path, source_root)
    if extension == ".docx":
        return load_docx(file_path, source_root)
    return load_txt(file_path, source_root)
