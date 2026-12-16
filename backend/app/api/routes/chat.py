from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/chat", tags=["Chat"])


class ChatRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    top_k: int = Field(default=3, ge=1, le=10)


class RetrievedResult(BaseModel):
    text: str
    source: str | None = None
    page: int | None = None
    chunk_index: int | None = None
    similarity: float


class ChatResponse(BaseModel):
    query: str
    mode: str
    results: list[RetrievedResult]


@router.post("/retrieve", response_model=ChatResponse)
def retrieve_information(
    request_data: ChatRequest,
    request: Request
):
    try:
        # Load the retriever once and reuse it for subsequent requests.
        if not hasattr(request.app.state, "retriever"):
            from app.rag.retriever import Retriever
            request.app.state.retriever = Retriever()

        retriever = request.app.state.retriever

        results = retriever.retrieve(
            query=request_data.query,
            top_k=request_data.top_k
        )

        formatted_results = []

        for result in results:
            metadata = result.get("metadata", {})

            formatted_results.append({
                "text": result["text"],
                "source": metadata.get("source"),
                "page": metadata.get("page"),
                "chunk_index": metadata.get("chunk_index"),
                "similarity": result["similarity"]
            })

        return {
            "query": request_data.query,
            "mode": "rag_only",
            "results": formatted_results
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Retrieval failed: {str(error)}"
        )