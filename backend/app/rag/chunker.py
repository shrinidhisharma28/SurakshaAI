
def chunk_text(
    text: str,
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30
) -> list[str]:
    """Create token-limited chunks while retaining paragraph boundaries."""

    if max_tokens <= 0:
        raise ValueError("max_tokens must be positive.")

    if overlap_tokens < 0 or overlap_tokens >= max_tokens:
        raise ValueError("Invalid overlap_tokens value.")

    paragraphs = [
        paragraph.strip()
        for paragraph in text.split("\n")
        if paragraph.strip()
    ]

    separator = tokenizer.encode("\n", add_special_tokens=False)

    segments = []

    # Tokenize each paragraph and split oversized paragraphs.
    for paragraph in paragraphs:
        token_ids = tokenizer.encode(
            paragraph,
            add_special_tokens=False
        )

        for start in range(0, len(token_ids), max_tokens):
            segments.append(token_ids[start:start + max_tokens])

    chunks = []
    current = []

    for segment in segments:
        separator_ids = separator if current else []
        candidate = current + separator_ids + segment

        if len(candidate) <= max_tokens:
            current = candidate
            continue

        if current:
            chunks.append(tokenizer.decode(
                current,
                skip_special_tokens=True
            ).strip())

        overlap = current[-overlap_tokens:] if overlap_tokens else []

        available = max_tokens - len(segment)

        if len(overlap) > available:
            overlap = overlap[-available:] if available > 0 else []

        current = overlap + segment

    if current:
        chunks.append(tokenizer.decode(
            current,
            skip_special_tokens=True
        ).strip())

    return [chunk for chunk in chunks if chunk]


def chunk_documents(
    documents: list[dict],
    tokenizer,
    max_tokens: int = 240,
    overlap_tokens: int = 30
) -> list[dict]:
    """Chunk documents and preserve their metadata."""

    all_chunks = []

    for document in documents:
        chunks = chunk_text(
            document["text"],
            tokenizer=tokenizer,
            max_tokens=max_tokens,
            overlap_tokens=overlap_tokens
        )

        for index, chunk in enumerate(chunks):
            all_chunks.append({
                "text": chunk,
                "metadata": {
                    **document["metadata"],
                    "chunk_index": index
                }
            })

    return all_chunks
