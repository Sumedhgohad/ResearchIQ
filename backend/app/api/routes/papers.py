# backend/app/api/routes/papers.py
"""
Paper API routes: full CRUD for paper metadata, scoped to the authenticated user.

All operations require a valid JWT (via get_current_user) and enforce
ownership: a user can only read, update, or delete their own papers.
owner_id is never trusted from client input — it is always derived from
current_user.id.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User
from app.models.paper import Paper
from app.schemas.paper import PaperCreate, PaperResponse
from app.api.deps import get_current_user

router = APIRouter()


@router.post("/", response_model=PaperResponse, status_code=status.HTTP_201_CREATED)
def create_paper(
    paper_in: PaperCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """
    Create paper metadata for the authenticated user.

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

    return {"detail": "Paper deleted successfully"}