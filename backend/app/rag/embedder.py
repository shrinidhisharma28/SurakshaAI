
from sentence_transformers import SentenceTransformer


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


class TextEmbedder:
    def __init__(self):
        self.model = SentenceTransformer(
            MODEL_NAME,
            device="cpu"
        )

    def embed_texts(self, texts: list[str]):
        """Convert text chunks into normalized embedding vectors."""

        if not texts:
            return []

        embeddings = self.model.encode(
            texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=True
        )

        return embeddings

    def count_tokens(self, texts: list[str]) -> list[int]:
        """Count tokens before model truncation."""

        tokenizer = self.model.tokenizer

        return [
            len(tokenizer.encode(text, add_special_tokens=True))
            for text in texts
        ]
