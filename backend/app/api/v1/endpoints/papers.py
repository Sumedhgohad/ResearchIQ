"""
Endpoints for paper upload, retrieval, listing, and deletion.

Placeholder routes only — no business logic implemented yet.
Actual handling (saving to S3, DB writes, text extraction, etc.)
will call into app/services/paper_service.py once implemented.
"""

from fastapi import APIRouter

router = APIRouter()


@router.post("/upload")
def upload_paper():
    """Upload a research paper file. Logic pending."""
    pass


@router.get("/")
def list_papers():
    """List all uploaded papers. Logic pending."""
    pass


@router.get("/{paper_id}")
def get_paper(paper_id: int):
    """Retrieve a single paper's metadata. Logic pending."""
    pass


@router.delete("/{paper_id}")
def delete_paper(paper_id: int):
    """Delete a paper. Logic pending."""
    pass
