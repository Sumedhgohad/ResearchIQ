"""
SQLAlchemy engine and session setup for PostgreSQL.

Provides:
- engine: the SQLAlchemy Engine bound to DATABASE_URL from settings.
- SessionLocal: a session factory used to create per-request DB sessions.
- Base: the declarative base that all ORM models (app/models/*) inherit from.
- get_db(): a FastAPI dependency that yields a session and closes it after use.

No tables are created here — that will be handled by Alembic migrations
once the models are implemented.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.core.config import settings

engine = create_engine(settings.DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """FastAPI dependency that provides a database session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
