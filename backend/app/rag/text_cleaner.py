
import re


def clean_text(text: str) -> str:
    """Clean extracted text without changing its meaning."""

    # Remove null characters
    text = text.replace("\x00", "")

    # Normalize line endings
    text = text.replace("\r\n", "\n").replace("\r", "\n")

    # Join words broken by PDF line wrapping, e.g. emer-\ngency
    text = re.sub(r"(?<=\w)-\n(?=\w)", "", text)

    # Remove unnecessary spaces and tabs
    text = re.sub(r"[ \t]+", " ", text)

    # Normalize excessive blank lines
    text = re.sub(r"\n{3,}", "\n\n", text)

    return text.strip()
