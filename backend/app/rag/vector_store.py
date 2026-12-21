
"""Persistent local ChromaDB adapter for embedded document chunks."""

import hashlib

import chromadb

from app.config import CHROMA_PATH


COLLECTION_NAME = "suraksha_emergency_knowledge"


class VectorStore:
    def __init__(self, path=None):
        self.path = CHROMA_PATH if path is None else path
        self.path.mkdir(parents=True, exist_ok=True)
        self.client = chromadb.PersistentClient(path=str(self.path))
        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )

    @staticmethod
    def generate_id(metadata: dict, text: str) -> str:
        identity = "|".join([
            str(metadata.get("source", "")),
            str(metadata.get("page", "")),
            str(metadata.get("chunk_index", "")),
            text,
        ])
        return hashlib.sha256(identity.encode("utf-8")).hexdigest()

    @staticmethod
    def clean_metadata(metadata: dict) -> dict:
        return {
            key: value if isinstance(value, (str, int, float, bool)) else str(value)
            for key, value in metadata.items()
            if value is not None
        }

    def add_chunks(self, chunks: list[dict], embeddings) -> int:
        if len(chunks) != len(embeddings):
            raise ValueError("Number of chunks and embeddings must match.")

        if not chunks:
            return 0

        batch_size = 100

        for start in range(0, len(chunks), batch_size):
            chunk_batch = chunks[start:start + batch_size]
            embedding_batch = embeddings[start:start + batch_size]

            self.collection.upsert(
                ids=[
                    self.generate_id(item["metadata"], item["text"])
                    for item in chunk_batch
                ],
                documents=[item["text"] for item in chunk_batch],
                metadatas=[
                    self.clean_metadata(item["metadata"])
                    for item in chunk_batch
                ],
                embeddings=[
                    embedding.tolist()
                    for embedding in embedding_batch
                ],
            )

        return len(chunks)

    def search(self, query_embedding, n_results: int = 5) -> list[dict]:
        if n_results <= 0:
            raise ValueError("n_results must be greater than zero.")

        total = self.collection.count()

        if total == 0:
            return []

        results = self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=min(n_results, total),
            include=["documents", "metadatas", "distances"],
        )

        retrieved = []

        for index, item_id in enumerate(results["ids"][0]):
            distance = results["distances"][0][index]

            retrieved.append({
                "id": item_id,
                "text": results["documents"][0][index],
                "metadata": results["metadatas"][0][index] or {},
                "distance": distance,
                "similarity": 1.0 - distance,
            })

        return retrieved

    def get_chunks_by_source(self, source: str) -> list[dict]:
        """Retrieve stored chunks belonging to one source document."""

        results = self.collection.get(
            where={"source": source},
            include=["documents", "metadatas"],
        )

        chunks = []

        for item_id, text, metadata in zip(
            results["ids"],
            results["documents"],
            results["metadatas"],
        ):
            chunks.append({
                "id": item_id,
                "text": text,
                "metadata": metadata or {},
            })

        return chunks

    def count(self) -> int:
        return self.collection.count()

    def reset(self) -> None:
        """Delete and recreate this collection; callers must opt into this explicitly."""

        self.client.delete_collection(COLLECTION_NAME)

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"},
        )
