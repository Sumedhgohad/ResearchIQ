# backend/app/models/__init__.py
"""
Ensures all ORM models are imported and registered with SQLAlchemy's
mapper registry as soon as `app.models` is imported anywhere.

This fixes relationship string-resolution errors (e.g. relationship("Paper")
failing to locate "Paper") that occur when a model is referenced only by
name in a relationship() but its module was never actually imported.
"""

from app.models.user import User  # noqa: F401
from app.models.paper import Paper  # noqa: F401