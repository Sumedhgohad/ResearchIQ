"""
Endpoints for asking questions about papers via RAG.

Placeholder routes only. Actual retrieval-augmented generation logic
will live in app/services/qa_service.py once the LLM (Gemini) and
vector DB (ChromaDB) integrations are implemented.
"""

from fastapi import APIRouter

router = APIRouter()


@router.post("/ask")
def ask_question():
    """Ask a question about one or more papers. Logic pending."""
    pass
