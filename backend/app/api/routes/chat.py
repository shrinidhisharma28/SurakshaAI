"""Chat-related retrieval endpoints (retrieval only; no answer generation)."""

import logging

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field


logger = logging.getLogger(__name__)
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
def retrieve_information(request_data: ChatRequest, request: Request):
    """Return matching local knowledge excerpts; this endpoint does not generate advice."""
    retriever = request.app.state.retriever
    if retriever is None:
        with request.app.state.retriever_lock:
            retriever = request.app.state.retriever
            if retriever is None:
                try:
                    from app.rag.retriever import Retriever
                    retriever = Retriever()
                    request.app.state.retriever = retriever
                except Exception as error:
                    logger.exception("Could not initialize the local knowledge retriever")
                    raise HTTPException(
                        status_code=503,
                        detail="Local knowledge retrieval is unavailable.",
                    ) from error

    try:
        results = retriever.retrieve(request_data.query, top_k=request_data.top_k)
    except Exception as error:
        logger.exception("Local knowledge retrieval failed")
        raise HTTPException(
            status_code=503,
            detail="Local knowledge retrieval is unavailable.",
        ) from error

    formatted = []
    for result in results:
        metadata = result.get("metadata", {})
        formatted.append({
            "text": result["text"],
            "source": metadata.get("source"),
            "page": metadata.get("page"),
            "chunk_index": metadata.get("chunk_index"),
            "similarity": result["similarity"],
        })

    return {"query": request_data.query, "mode": "rag_only", "results": formatted}
