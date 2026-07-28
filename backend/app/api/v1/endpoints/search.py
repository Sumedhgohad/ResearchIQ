"""
Endpoints for searching across uploaded papers.

Placeholder routes only. Actual semantic/keyword search logic
will live in app/services/search_service.py once ChromaDB is wired in.
"""

from fastapi import APIRouter

router = APIRouter()


@router.get("/")
def search_papers(query: str = ""):
    """Search papers by query string. Logic pending."""
    pass
