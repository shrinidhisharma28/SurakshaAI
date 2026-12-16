"""CPU embedding model wrapper with configurable model/cache location."""

from sentence_transformers import SentenceTransformer

from app.config import MODEL_LOCAL_FILES_ONLY, MODEL_NAME_OR_PATH


class TextEmbedder:
    def __init__(self, model_name_or_path: str | None = None):
        self.model = SentenceTransformer(
            model_name_or_path or MODEL_NAME_OR_PATH,
            device="cpu",
            local_files_only=MODEL_LOCAL_FILES_ONLY,
        )

    def embed_texts(self, texts: list[str]):
        """Convert text into normalized embedding vectors."""
        if not texts:
            return []
        return self.model.encode(
            texts,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False,
        )

    def count_tokens(self, texts: list[str]) -> list[int]:
        """Count model tokenizer tokens, including special tokens."""
        return [
            len(self.model.tokenizer.encode(text, add_special_tokens=True))
            for text in texts
        ]
