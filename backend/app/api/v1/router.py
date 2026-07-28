"""
Aggregates all endpoint routers under a single APIRouter for v1 of the API.

Why this file exists:
- Keeps main.py free of per-feature routing details.
- Makes it easy to add a v2 API later without touching v1 code.

No business logic lives here — it only imports and includes routers
defined in app/api/v1/endpoints/.
"""

from app.api.v1.endpoints import auth, papers, qa
from fastapi import APIRouter

from app.api.v1.endpoints import search

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(papers.router, prefix="/papers", tags=["papers"])
api_router.include_router(search.router, prefix="/search", tags=["search"])
api_router.include_router(qa.router, prefix="/qa", tags=["qa"])
