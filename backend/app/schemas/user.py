# backend/app/schemas/user.py
"""
Pydantic schemas for User-related request/response validation.
"""

from datetime import datetime

from pydantic import BaseModel, EmailStr, ConfigDict, Field


class UserBase(BaseModel):
    """Shared base fields common to user-related schemas."""

    # EmailStr validates proper email format at parse time
    email: EmailStr


class UserCreate(UserBase):
    """Schema for registering a new user. Takes a plaintext password from the client."""

    # Plaintext password submitted by the client; hashing happens later in the service layer
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    """Schema for user login requests."""

    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserResponse(UserBase):
    """
    Schema for safely returning user data to clients.

    Excludes hashed_password — only id, email, and created_at are exposed.
    """

    id: int
    created_at: datetime

    # Allows this schema to be built directly from a SQLAlchemy User ORM instance
    model_config = ConfigDict(from_attributes=True)