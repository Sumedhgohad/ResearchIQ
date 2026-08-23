# backend/app/core/security.py
"""
Security utilities: password hashing and JWT access token creation/verification.
"""

from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import settings

# --- Password hashing ---

# CryptContext manages the hashing scheme(s) and handles algorithm upgrades
# transparently (e.g. if you add a new scheme later, deprecated="auto" will
# re-hash old passwords on next verify without breaking existing hashes).
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_password_hash(password: str) -> str:
    """Hash a plaintext password for safe storage in the database."""
    return pwd_context.hash(password)


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plaintext password against a stored bcrypt hash."""
    return pwd_context.verify(plain_password, hashed_password)


# --- JWT access tokens ---


def create_access_token(data: dict, expires_delta: timedelta | None = None) -> str:
    """
    Create a signed JWT access token.

    `data` is typically a dict like {"sub": user_email_or_id} identifying the
    token's subject. Adds an "exp" claim so the token expires automatically.
    """
    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_access_token(token: str) -> dict | None:
    """
    Decode and verify a JWT access token.

    Returns the decoded payload dict if the token is valid and not expired,
    or None if verification fails (invalid signature, expired, malformed, etc.).
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        return None