# app/models/user.py
"""
SQLAlchemy ORM model for the User entity.
"""

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base

if TYPE_CHECKING:
    from app.models.paper import Paper


class User(Base):
    __tablename__ = "users"

    # Primary key
    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # User's email address — must be unique across all users, indexed for fast lookups (e.g. login)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)

    # Hashed password (never store plaintext passwords)
    hashed_password: Mapped[str] = mapped_column(String(255), nullable=False)

    # Timestamp of account creation, set automatically by the database at insert time
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # One User can own many Papers. "papers" gives access to all Paper rows owned by this user.
    papers: Mapped[list["Paper"]] = relationship(
        "Paper", back_populates="owner", cascade="all, delete-orphan"
    )