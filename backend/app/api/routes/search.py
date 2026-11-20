# backend/app/api/routes/search.py
"""
Semantic search endpoint for ResearchIQ.

POST /api/v1/search/semantic
  - Requires a valid JWT (via get_current_user)
  - Accepts a natural-language query and an optional paper_id filter
  - Returns the top-k most relevant PDF chunks from ChromaDB
  - Enforces strict per-user result isolation (user_id from JWT, never client input)
"""

import logging

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from typing import Optional

from app.api.deps import get_current_user
from app.models.user import User
from app.services.search_service import semantic_search

logger = logging.getLogger(__name__)

router = APIRouter()


# ---------------------------------------------------------------------------
# Request / Response schemas
# ---------------------------------------------------------------------------


class SemanticSearchRequest(BaseModel):
    query: str = Field(..., description="Natural-language search string.")
    paper_id: Optional[int] = Field(
        None, description="Restrict results to a single paper (optional)."
    )
    top_k: int = Field(5, ge=1, le=20, description="Number of results (1–20).")


class ChunkResult(BaseModel):
    chunk_id: str
    text: str
    paper_id: Optional[int]
    chunk_index: Optional[int]
    page: Optional[int]
    distance: float
    relevance_score: float


class SemanticSearchResponse(BaseModel):
    query: str
    results: list[ChunkResult]
    total: int


# ---------------------------------------------------------------------------
# Endpoint
# ---------------------------------------------------------------------------


@router.post(
    "/semantic",
    response_model=SemanticSearchResponse,
    summary="Semantic search over indexed PDF chunks",
)
def semantic_search_endpoint(
    request: SemanticSearchRequest,
    current_user: User = Depends(get_current_user),
) -> SemanticSearchResponse:
    """
    Search the authenticated user's indexed PDF chunks using semantic similarity.

    - **query**: The search string (must not be blank).
    - **paper_id**: Optional. Restrict results to a specific paper you own.
    - **top_k**: How many results to return (default 5, max 20).

    Returns up to `top_k` chunks ranked by relevance, with cosine distance
    and a normalised relevance score (1 = perfect match, 0 = unrelated).
    """
    query = request.query.strip()
    if not query:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Query must not be empty.",
        )

    logger.info(
        "Semantic search: user_id=%s paper_id=%s top_k=%s query=%r",
        current_user.id,
        request.paper_id,
        request.top_k,
        query[:80],
    )

    chunks = semantic_search(
        query=query,
        user_id=current_user.id,
        paper_id=request.paper_id,
        top_k=request.top_k,
    )

    return SemanticSearchResponse(
        query=query,
        results=chunks,
        total=len(chunks),
    )
