# backend/app/api/deps.py
"""
Reusable FastAPI dependency for retrieving the current authenticated user
from a JWT bearer token. Used to protect future endpoints.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.core.security import decode_access_token
from app.models.user import User

# Reads the "Authorization: Bearer <token>" header. Unlike OAuth2PasswordBearer,
# this does NOT assume an OAuth2 password-grant form login — Swagger's
# "Authorize" dialog simply asks you to paste a token, which matches our
# JSON-based /login endpoint.
bearer_scheme = HTTPBearer()


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    """
    Decode the bearer token, look up the corresponding user, and return it.

    Raises HTTP 401 if the token is missing/invalid/expired, has no valid
    `sub` claim, or the user no longer exists.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    token = credentials.credentials

    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception

    email: str | None = payload.get("sub")
    if email is None:
        raise credentials_exception

    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception

    return user