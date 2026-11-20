# backend/app/api/routes/papers.py
"""
Paper API routes: full CRUD for paper metadata, plus GCS-backed PDF upload,
scoped to the authenticated user.

All operations require a valid JWT (via get_current_user) and enforce
ownership: a user can only read, update, or delete their own papers.
owner_id is never trusted from client input — it is always derived from
current_user.id.

TEMPORARY: upload_paper() currently logs the full GCS exception and
includes it in the 502 response detail, to diagnose an upload failure.
Revert both once the root cause is found (see comments below).
"""

import logging

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.paper import Paper
from app.schemas.paper import PaperCreate, PaperResponse
from app.api.deps import get_current_user
from app.services.storage_service import upload_pdf_to_gcs
from app.services.paper_service import process_paper_pdf, delete_paper_chunks

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/", response_model=PaperResponse, status_code=status.HTTP_201_CREATED)
def create_paper(
    paper_in: PaperCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create paper metadata from a client-supplied file_url (existing JSON flow).

    Note: PaperCreate includes an owner_id field, but it is intentionally
    ignored here — the owner is always set from the authenticated user's
    own ID (current_user.id), never from client input.
    """
    new_paper = Paper(
        title=paper_in.title,
        authors=paper_in.authors,
        abstract=paper_in.abstract,
        publication_year=paper_in.publication_year,
        file_url=paper_in.file_url,
        owner_id=current_user.id,
    )
    db.add(new_paper)
    db.commit()
    db.refresh(new_paper)

    return new_paper


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_paper(
    title: str = Form(...),
    authors: str | None = Form(None),
    abstract: str | None = Form(None),
    publication_year: int | None = Form(None),
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Upload a PDF to Google Cloud Storage and create the corresponding
    Paper row, scoped to the authenticated user.

    Order of operations matters here: the file is uploaded to GCS BEFORE
    any database write. If the GCS upload fails, no Paper row is ever
    created — this avoids invalid/orphaned records pointing at a file
    that doesn't actually exist in storage.

    The bucket itself is not made public here or anywhere in this flow;
    file_url stores only the GCS object path, not a public URL.
    """
    # Validate the upload is a PDF (check both content-type and extension,
    # since some clients don't set content-type reliably)
    is_pdf_content_type = file.content_type == "application/pdf"
    is_pdf_extension = (file.filename or "").lower().endswith(".pdf")

    if not (is_pdf_content_type or is_pdf_extension):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are accepted",
        )

    file_bytes = await file.read()

    # file.filename can technically be None (UploadFile types it as str | None),
    # so fall back to a safe default rather than passing None into the storage service.
    safe_filename = file.filename or "upload.pdf"

    # Upload to GCS first. On failure, return an error without touching
    # PostgreSQL at all — no invalid Paper row is created.
    try:
        object_path = upload_pdf_to_gcs(file_bytes, safe_filename)
    except Exception as e:
        # TEMPORARY diagnostic: logs full traceback to the server console
        # and includes the exception message in the response, so we can
        # see exactly what's failing. Revert to a generic detail message
        # (and drop the {e}) once the cause is fixed.
        logger.exception("GCS upload failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Failed to upload file to storage: {e}",
        )

    new_paper = Paper(
        title=title,
        authors=authors,
        abstract=abstract,
        publication_year=publication_year,
        file_url=object_path,
        owner_id=current_user.id,
    )
    db.add(new_paper)
    db.commit()
    db.refresh(new_paper)

    # Process PDF for RAG: extract text, chunk, embed, and store in persistent ChromaDB.
    # Handled gracefully so indexing failures/empty PDFs never break the GCS upload or DB record.
    indexing_result = process_paper_pdf(
        file_bytes=file_bytes,
        paper_id=new_paper.id,
        user_id=current_user.id,
    )

    response = PaperResponse.model_validate(new_paper).model_dump()
    response["status"] = indexing_result.get("status", "indexed")
    response["chunks_count"] = indexing_result.get("chunks_count", 0)
    return response


@router.get("/", response_model=list[PaperResponse])
def list_my_papers(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return only the papers owned by the currently authenticated user.

    owner_id is never accepted from query params or request body — it is
    always derived from the verified JWT via current_user.id.
    """
    papers = db.query(Paper).filter(Paper.owner_id == current_user.id).all()
    return papers


@router.get("/{paper_id}", response_model=PaperResponse)
def get_paper(
    paper_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Return a single paper by ID, only if it belongs to the authenticated user.

    Both existence and ownership are checked in one query, and both failure
    cases (paper doesn't exist / paper belongs to someone else) return the
    same 404 — this avoids leaking whether a given paper_id exists at all
    for another user's account.
    """
    paper = (
        db.query(Paper)
        .filter(Paper.id == paper_id, Paper.owner_id == current_user.id)
        .first()
    )

    if paper is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paper not found",
        )

    return paper


@router.put("/{paper_id}", response_model=PaperResponse)
def update_paper(
    paper_id: int,
    paper_in: PaperCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Update an existing paper, only if it belongs to the authenticated user.

    Same combined ownership+existence check as get_paper, so a user gets an
    identical 404 whether the paper doesn't exist or belongs to someone else.
    owner_id is never taken from paper_in — it stays fixed at current_user.id.
    """
    paper = (
        db.query(Paper)
        .filter(Paper.id == paper_id, Paper.owner_id == current_user.id)
        .first()
    )

    if paper is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paper not found",
        )

    paper.title = paper_in.title
    paper.authors = paper_in.authors
    paper.abstract = paper_in.abstract
    paper.publication_year = paper_in.publication_year
    paper.file_url = paper_in.file_url
    # owner_id intentionally left untouched — stays current_user.id

    db.commit()
    db.refresh(paper)

    return paper


@router.delete("/{paper_id}", status_code=status.HTTP_200_OK)
def delete_paper(
    paper_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Delete a paper, only if it belongs to the authenticated user.

    Same combined ownership+existence check as get_paper/update_paper —
    identical 404 whether the paper doesn't exist or belongs to someone else.
    """
    paper = (
        db.query(Paper)
        .filter(Paper.id == paper_id, Paper.owner_id == current_user.id)
        .first()
    )

    if paper is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paper not found",
        )

    db.delete(paper)
    db.commit()

    # Clean up associated vector embeddings from ChromaDB
    delete_paper_chunks(paper_id)

    return {"detail": "Paper deleted successfully"}