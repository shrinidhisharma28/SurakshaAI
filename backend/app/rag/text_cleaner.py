"""Conservative cleanup for text extracted from source documents."""

import re


def clean_text(text: str) -> str:
    """Normalize extraction artifacts without intentionally changing meaning."""
    text = text.replace("\x00", "")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    text = re.sub(r"(?<=\w)-\n(?=\w)", "", text)
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()
