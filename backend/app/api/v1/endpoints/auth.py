"""
Endpoints for user authentication (signup, login, token refresh).

Placeholder routes only. JWT-based auth logic will be implemented
later using app/core/security.py.
"""

from fastapi import APIRouter

router = APIRouter()


@router.post("/signup")
def signup():
    """Register a new user. Logic pending."""
    pass


@router.post("/login")
def login():
    """Authenticate a user and issue a JWT. Logic pending."""
    pass
