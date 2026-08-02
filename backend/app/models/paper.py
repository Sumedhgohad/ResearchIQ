# app/models/paper.py
"""
SQLAlchemy ORM model for the Paper entity.
"""

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import String, Integer, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base

if TYPE_CHECKING:
    from app.models.user import User


class Paper(Base):
    __tablename__ = "papers"

    # Primary key
    id: Mapped[int] = mapped_column(primary_key=True, index=True)

    # Title of the paper — required, indexed to speed up title-based search/filtering
    title: Mapped[str] = mapped_column(String(500), nullable=False, index=True)

    # Author names, stored as a single string (e.g. comma-separated). Optional at upload time.
    authors: Mapped[str | None] = mapped_column(String(1000), nullable=True)

    # Abstract/summary text of the paper — can be long, so use Text instead of String
    abstract: Mapped[str | None] = mapped_column(Text, nullable=True)

    # Year the paper was published — optional, since it may not always be known/extracted
    publication_year: Mapped[int | None] = mapped_column(Integer, nullable=True)

    # URL pointing to the paper's file location in AWS S3 — required, since every paper must have a stored file
    file_url: Mapped[str] = mapped_column(String(1000), nullable=False)

    # Timestamp of when the paper was uploaded, set automatically by the database
    upload_date: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )

    # Foreign key linking this paper to the user who uploaded it. Indexed for fast lookups by owner.
    owner_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"), nullable=False, index=True
    )

    # Relationship back to the owning User
    owner: Mapped["User"] = relationship("User", back_populates="papers")