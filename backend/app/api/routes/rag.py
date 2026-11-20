# backend/app/api/routes/rag.py
"""
RAG (Retrieval-Augmented Generation) API routes.

Provides endpoints allowing authenticated users to ask questions about their
uploaded research papers and receive Gemini-generated answers grounded
in retrieved ChromaDB PDF chunks.
"""

import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import settings
from app.database.session import get_db
from app.models.paper import Paper
from app.models.user import User
from app.services.rag_service import answer_question_with_rag

logger = logging.getLogger(__name__)

router = APIRouter()


class RagAskRequest(BaseModel):
    paper_id: int = Field(..., description="ID of the research paper to query.")
    question: str = Field(..., description="The user question about the paper.")


class SourceChunkMetadata(BaseModel):
    chunk_id: str
    paper_id: int
    chunk_index: Optional[int] = None
    page: Optional[int] = None
    distance: float
    relevance_score: float
    text: str


class RagAskResponse(BaseModel):
    paper_id: int
    question: str
    answer: str
    sources: list[SourceChunkMetadata]


@router.post(
    "/ask",
    response_model=RagAskResponse,
    summary="Ask a question about an uploaded paper using Gemini RAG",
)
def ask_paper_question(
    request: RagAskRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> RagAskResponse:
    """
    Ask a question about an authenticated user's uploaded research paper.

    - **paper_id**: ID of the paper in the database.
    - **question**: Natural language query regarding the paper content.

    Workflow:
    1. Validates that the question is non-empty.
    2. Verifies paper existence and enforces ownership (user isolation).
    3. Verifies that GEMINI_API_KEY is configured.
    4. Retrieves relevant chunks from ChromaDB for this paper and user.
    5. Prompts Gemini to generate an answer grounded strictly in the retrieved chunks.
    6. Returns the answer and source chunk metadata for frontend citations.
    """
    clean_question = request.question.strip()
    if not clean_question:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Question must not be empty.",
        )

    # 1. Verify paper exists in PostgreSQL
    paper = db.query(Paper).filter(Paper.id == request.paper_id).first()
    if not paper:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Paper with id {request.paper_id} not found.",
        )

    # 2. Enforce strict user isolation: current user must own this paper
    if paper.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to access this paper.",
        )

    # 3. Check for Gemini API key configuration
    if not settings.GEMINI_API_KEY or not settings.GEMINI_API_KEY.strip():
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Gemini API key is not configured. Please set GEMINI_API_KEY in the backend .env file.",
        )

    # 4. Generate answer via RAG service
    try:
        rag_result = answer_question_with_rag(
            question=clean_question,
            paper_id=paper.id,
            paper_title=paper.title,
            user_id=current_user.id,
            top_k=5,
        )
    except ValueError as val_err:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(val_err),
        )
    except Exception as exc:
        logger.error("Error generating answer with Gemini: %s", exc, exc_info=True)
        # Avoid exposing API keys or sensitive stack traces in HTTP responses
        error_type = type(exc).__name__
        error_msg = str(exc)
        if "API_KEY_INVALID" in error_msg or "API key not valid" in error_msg:
            detail_msg = "Gemini API error: Provided API key is invalid."
        elif "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            detail_msg = "Gemini API error: Quota exceeded. Please try again later."
        else:
            detail_msg = f"Gemini API error ({error_type}): {error_msg[:120]}"

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=detail_msg,
        )

    sources = [
        SourceChunkMetadata(
            chunk_id=src["chunk_id"],
            paper_id=src["paper_id"],
            chunk_index=src.get("chunk_index"),
            page=src.get("page"),
            distance=src.get("distance", 0.0),
            relevance_score=src.get("relevance_score", 0.0),
            text=src["text"],
        )
        for src in rag_result["sources"]
    ]

    return RagAskResponse(
        paper_id=paper.id,
        question=clean_question,
        answer=rag_result["answer"],
        sources=sources,
    )
