
from app.rag.embedder import TextEmbedder
from app.rag.vector_store import VectorStore


class Retriever:
    def __init__(self):
        self.embedder = TextEmbedder()
        self.vector_store = VectorStore()

    def retrieve(self, query: str, top_k: int = 5) -> list[dict]:
        """Retrieve relevant knowledge chunks for a user question."""

        if not query or not query.strip():
            raise ValueError("Query cannot be empty.")

        if top_k <= 0:
            raise ValueError("top_k must be greater than zero.")

        # Convert the question into an embedding.
        query_embedding = self.embedder.embed_texts(
            [query.strip()]
        )[0]

        # Search the vector database.
        results = self.vector_store.search(
            query_embedding=query_embedding,
            n_results=top_k
        )

        return results
