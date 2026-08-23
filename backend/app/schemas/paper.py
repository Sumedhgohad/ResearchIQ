# backend/app/schemas/paper.py
"""
Pydantic schemas for Paper-related request/response validation.
"""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class PaperBase(BaseModel):
    """Shared base fields common to paper-related schemas."""

    title: str = Field(min_length=1, max_length=500)

    # Author names as a single string (e.g. comma-separated); optional since it may not always be known at upload
    authors: str | None = Field(default=None, max_length=1000)

    # Optional summary/abstract text
    abstract: str | None = None

    # Optional publication year; bounded to a sane range to catch obvious bad input
    publication_year: int | None = Field(default=None, ge=1000, le=2100)


class PaperCreate(PaperBase):
    """Schema for creating/saving paper metadata."""

    # URL of the uploaded file in AWS S3 — required, since a paper record must reference its file
    file_url: str = Field(min_length=1, max_length=1000)

    # ID of the user who owns/uploaded this paper
    owner_id: int


class PaperResponse(PaperBase):
    """Schema for safely returning paper data to clients."""

    id: int
    file_url: str
    upload_date: datetime
    owner_id: int

    # Allows this schema to be built directly from a SQLAlchemy Paper ORM instance
    model_config = ConfigDict(from_attributes=True)