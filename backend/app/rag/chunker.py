
"""Structure-aware token chunking with overlap and metadata retention."""

import re


def _is_heading(text: str) -> bool:
    """Identify common document heading formats."""

    text = text.strip()

    if not text:
        return False

    # Markdown headings
    if text.startswith("#"):
        return True

    # Numbered headings: 1. Introduction, 2.1 Safety Measures
    if re.match(r"^\d+(?:\.\d+)*[.)]?\s+[A-Z]", text):
        return True

    # Short, predominantly uppercase headings
    letters = [char for char in text if char.isalpha()]
    if (
        len(text) <= 100
        and letters
        and sum(char.isupper() for char in letters) / len(letters) > 0.8
    ):
        return True

    return False


def _split_sentences(text: str) -> list[str]:
    """Split text into sentence-like units."""

    sentences = re.split(r"(?<=[.!?])\s+", text.strip())

    return [
        sentence.strip()
        for sentence in sentences
        if sentence.strip()
    ]


def _token_count(text: str, tokenizer) -> int:
    return len(
        tokenizer.encode(text, add_special_tokens=True)
    )


def _split_long_text(
    text: str,
    tokenizer,
    max_tokens: int,
) -> list[str]:
    """Split oversized text into token-bounded pieces."""

    token_ids = tokenizer.encode(
        text,
        add_special_tokens=False
    )

    pieces = []

    for start in range(0, len(token_ids), max_tokens):
        piece_ids = token_ids[start:start + max_tokens]

        piece = tokenizer.decode(
            piece_ids,
            skip_special_tokens=True
        ).strip()

        if piece:
            pieces.append(piece)

    return pieces


def _get_sections(text: str) -> list[list[str]]:
    """Group paragraphs into sections using detected headings."""

    lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")

    sections = []
    current_section = []
    current_paragraph = []

    def flush_paragraph():
        if current_paragraph:
            paragraph = " ".join(current_paragraph).strip()

            if paragraph:
                current_section.append(paragraph)

            current_paragraph.clear()

    def flush_section():
        flush_paragraph()

        if current_section:
            sections.append(current_section.copy())
            current_section.clear()

    for line in lines:
        line = line.strip()

        if not line:
            flush_paragraph()
            continue

        if _is_heading(line):
            flush_section()
            current_section.append(line)
            continue

        current_paragraph.append(line)

    flush_section()

    return sections


def chunk_text(
    text: str,
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30,
) -> list[str]:
    """
    Create structure-aware chunks while respecting the token limit.

    Headings create section boundaries. Sentences are kept together
    whenever possible, and overlap is retained within each section.
    """

    if max_tokens <= 0:
        raise ValueError("max_tokens must be positive.")

    if overlap_tokens < 0 or overlap_tokens >= max_tokens:
        raise ValueError(
            "overlap_tokens must be between zero and max_tokens - 1."
        )

    if not text or not text.strip():
        return []

    sections = _get_sections(text)
    chunks = []

    for section in sections:
        heading = None
        content = section.copy()

        # Keep the first detected heading as context for this section.
        if content and _is_heading(content[0]):
            heading = content.pop(0)

        units = []

        for paragraph in content:
            sentences = _split_sentences(paragraph)

            if not sentences:
                continue

            for sentence in sentences:
                if _token_count(sentence, tokenizer) <= max_tokens:
                    units.append(sentence)
                else:
                    units.extend(
                        _split_long_text(
                            sentence,
                            tokenizer,
                            max_tokens - 2
                        )
                    )

        current_units = []

        def build_text(items):
            parts = []

            if heading:
                parts.append(heading)

            parts.extend(items)

            return "\n".join(parts).strip()

        def flush_chunk():
            nonlocal current_units

            if current_units:
                chunk = build_text(current_units)

                if chunk:
                    chunks.append(chunk)

        for unit in units:
            candidate = build_text(current_units + [unit])

            if _token_count(candidate, tokenizer) <= max_tokens:
                current_units.append(unit)
                continue

            if current_units:
                flush_chunk()

            # Preserve complete previous sentence units as overlap.
            overlap = []
            if overlap_tokens > 0:
                for previous in reversed(current_units):
                    proposed = [previous] + overlap
                    proposed_text = build_text(proposed)

                    if (
                        _token_count(proposed_text, tokenizer)
                        <= overlap_tokens
                    ):
                        overlap = proposed
                    else:
                        break

            current_units = overlap

            candidate = build_text(current_units + [unit])

            if _token_count(candidate, tokenizer) <= max_tokens:
                current_units.append(unit)
            else:
                # Fallback for an oversized unit or heading.
                current_units = [unit]

                if _token_count(build_text(current_units), tokenizer) > max_tokens:
                    raise ValueError(
                        "A chunk exceeds max_tokens. "
                        "Check heading length or tokenizer configuration."
                    )

        flush_chunk()

    return chunks


def chunk_documents(
    documents: list[dict],
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30,
) -> list[dict]:
    """Chunk documents and retain their original metadata."""

    chunks = []

    for document in documents:
        document_chunks = chunk_text(
            document["text"],
            tokenizer,
            max_tokens,
            overlap_tokens,
        )

        for index, chunk in enumerate(document_chunks):
            chunks.append({
                "text": chunk,
                "metadata": {
                    **document["metadata"],
                    "chunk_index": index,
                },
            })

    return chunks
