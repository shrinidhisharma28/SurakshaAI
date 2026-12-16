"""Token-aware text chunking with overlap and document metadata retention."""


def chunk_text(
    text: str,
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30,
) -> list[str]:
    """Split text into bounded chunks, preserving paragraph boundaries where possible."""
    if max_tokens <= 0:
        raise ValueError("max_tokens must be positive.")
    if overlap_tokens < 0 or overlap_tokens >= max_tokens:
        raise ValueError("overlap_tokens must be between zero and max_tokens - 1.")

    paragraphs = [part.strip() for part in text.splitlines() if part.strip()]
    separator_ids = tokenizer.encode("\n", add_special_tokens=False)
    segments = []
    for paragraph in paragraphs:
        token_ids = tokenizer.encode(paragraph, add_special_tokens=False)
        segments.extend(
            token_ids[offset:offset + max_tokens]
            for offset in range(0, len(token_ids), max_tokens)
        )

    chunks = []
    current = []
    for segment in segments:
        joiner = separator_ids if current else []
        if len(current) + len(joiner) + len(segment) <= max_tokens:
            current.extend(joiner)
            current.extend(segment)
            continue

        if current:
            chunks.append(tokenizer.decode(current, skip_special_tokens=True).strip())
        overlap = current[-overlap_tokens:] if overlap_tokens else []
        room_for_overlap = max_tokens - len(segment)
        if len(overlap) > room_for_overlap:
            overlap = overlap[-room_for_overlap:] if room_for_overlap else []
        current = overlap + segment

    if current:
        chunks.append(tokenizer.decode(current, skip_special_tokens=True).strip())
    return [chunk for chunk in chunks if chunk]


def chunk_documents(
    documents: list[dict],
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30,
) -> list[dict]:
    """Chunk each document and attach stable per-document chunk indices."""
    chunks = []
    for document in documents:
        for index, text in enumerate(chunk_text(
            document["text"], tokenizer, max_tokens, overlap_tokens
        )):
            chunks.append({
                "text": text,
                "metadata": {**document["metadata"], "chunk_index": index},
            })
    return chunks
