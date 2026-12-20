"""Dependency-light checks for the RAG plumbing and preserved API routes."""

import unittest
from types import SimpleNamespace
from unittest.mock import patch

from app.api.routes.chat import ChatRequest, retrieve_information
from app.config import CHROMA_PATH, MODEL_NAME_OR_PATH
from app.main import app
from app.rag.chunker import chunk_documents, chunk_text
from app.rag.retriever import Retriever
from app.rag.text_cleaner import clean_text


class CharacterTokenizer:
    def encode(self, text, add_special_tokens=False):
        return list(text)

    def decode(self, tokens, skip_special_tokens=True):
        return "".join(tokens)


class FakeRetriever:
    def retrieve(self, query, top_k):
        return [{
            "text": "Follow local emergency guidance.",
            "metadata": {"source": "guide.txt", "page": 1, "chunk_index": 0},
            "similarity": 0.82,
        }][:top_k]


class FakeVectorStore:
    def count(self):
        return 2

    def search(self, query_embedding, n_results):
        return [
            {"text": "Weak match", "metadata": {}, "similarity": 0.15},
            {"text": "Relevant excerpt", "metadata": {}, "similarity": 0.56},
        ][:n_results]


class FakeEmbedder:
    def embed_texts(self, texts):
        return [[0.0, 1.0] for _ in texts]


class RagIntegrationTests(unittest.TestCase):
    def test_cleaner_normalizes_extraction_artifacts(self):
        self.assertEqual(clean_text(" emer-\ngency\r\n\x00care "), "emergency\ncare")

    def test_chunker_keeps_chunks_within_token_limit(self):
        tokenizer = CharacterTokenizer()
        chunks = chunk_text("abcdefghijklmnop", tokenizer, max_tokens=8, overlap_tokens=2)
        self.assertGreater(len(chunks), 1)
        self.assertTrue(all(len(tokenizer.encode(chunk)) <= 8 for chunk in chunks))

    def test_chunk_documents_preserves_source_metadata(self):
        chunks = chunk_documents(
            [{"text": "short text", "metadata": {"source": "guide.txt"}}],
            CharacterTokenizer(),
            max_tokens=20,
            overlap_tokens=2,
        )
        self.assertEqual(chunks[0]["metadata"], {"source": "guide.txt", "chunk_index": 0})

    def test_existing_root_and_health_routes_remain_registered(self):
        paths = {route.path for route in app.routes}
        self.assertTrue({"/", "/health", "/api/chat/retrieve"}.issubset(paths))

    def test_retrieval_endpoint_formats_local_sources(self):
        previous = app.state.retriever
        app.state.retriever = FakeRetriever()
        request = SimpleNamespace(app=app)
        try:
            response = retrieve_information(ChatRequest(query="emergency", top_k=3), request)
        finally:
            app.state.retriever = previous
        self.assertEqual(response["mode"], "rag_only")
        self.assertEqual(response["results"][0]["source"], "guide.txt")
        self.assertEqual(response["results"][0]["similarity"], 0.82)

    def test_retriever_discards_low_similarity_excerpts(self):
        retriever = Retriever(FakeVectorStore(), FakeEmbedder())
        with patch("app.rag.retriever.MIN_RETRIEVAL_SIMILARITY", 0.25):
            results = retriever.retrieve("heat wave", top_k=2)
        self.assertEqual([item["text"] for item in results], ["Relevant excerpt"])

    def test_local_model_and_database_have_defaults(self):
        self.assertEqual(MODEL_NAME_OR_PATH, "sentence-transformers/all-MiniLM-L6-v2")
        self.assertTrue(str(CHROMA_PATH).endswith("storage/chroma_db"))


if __name__ == "__main__":
    unittest.main()
