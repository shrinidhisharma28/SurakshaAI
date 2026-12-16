
from pathlib import Path
import hashlib

import chromadb


PROJECT_ROOT = Path(__file__).resolve().parents[2]
DB_PATH = PROJECT_ROOT / "storage" / "chroma_db"

COLLECTION_NAME = "suraksha_emergency_knowledge"


class VectorStore:
    def __init__(self):
        DB_PATH.mkdir(parents=True, exist_ok=True)

        self.client = chromadb.PersistentClient(
            path=str(DB_PATH)
        )

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )

    @staticmethod
    def generate_id(metadata: dict, text: str) -> str:
        """Generate a deterministic ID for each chunk."""

        identity = "|".join([
            str(metadata.get("source", "")),
            str(metadata.get("page", "")),
            str(metadata.get("chunk_index", "")),
            text
        ])

        return hashlib.sha256(
            identity.encode("utf-8")
        ).hexdigest()

    @staticmethod
    def clean_metadata(metadata: dict) -> dict:
        """Keep only metadata types supported by ChromaDB."""

        cleaned = {}

        for key, value in metadata.items():
            if isinstance(value, (str, int, float, bool)):
                cleaned[key] = value

            elif value is not None:
                cleaned[key] = str(value)

        return cleaned

    def add_chunks(
        self,
        chunks: list[dict],
        embeddings
    ):
        """Store text chunks, metadata and their embeddings."""

        if len(chunks) != len(embeddings):
            raise ValueError(
                "Number of chunks and embeddings must match."
            )

        if not chunks:
            return 0

        batch_size = 100

        for start in range(0, len(chunks), batch_size):
            batch_chunks = chunks[start:start + batch_size]
            batch_embeddings = embeddings[start:start + batch_size]

            ids = [
                self.generate_id(
                    chunk["metadata"],
                    chunk["text"]
                )
                for chunk in batch_chunks
            ]

            documents = [
                chunk["text"]
                for chunk in batch_chunks
            ]

            metadatas = [
                self.clean_metadata(chunk["metadata"])
                for chunk in batch_chunks
            ]

            vectors = [
                embedding.tolist()
                for embedding in batch_embeddings
            ]

            self.collection.upsert(
                ids=ids,
                documents=documents,
                metadatas=metadatas,
                embeddings=vectors
            )

        return len(chunks)

    def search(self, query_embedding, n_results: int = 5):
        """Retrieve the most relevant chunks."""

        total = self.collection.count()

        if total == 0:
            return []

        n_results = min(n_results, total)

        results = self.collection.query(
            query_embeddings=[query_embedding.tolist()],
            n_results=n_results,
            include=[
                "documents",
                "metadatas",
                "distances"
            ]
        )

        retrieved = []

        for index in range(len(results["ids"][0])):
            distance = results["distances"][0][index]

            retrieved.append({
                "id": results["ids"][0][index],
                "text": results["documents"][0][index],
                "metadata": results["metadatas"][0][index],
                "distance": distance,
                "similarity": 1 - distance
            })

        return retrieved

    def count(self):
        """Return the number of stored chunks."""

        return self.collection.count()

    def reset(self):
        self.client.delete_collection(COLLECTION_NAME)

        self.collection = self.client.get_or_create_collection(
            name=COLLECTION_NAME,
            metadata={"hnsw:space": "cosine"}
        )
