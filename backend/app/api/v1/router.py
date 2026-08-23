from fastapi import APIRouter

from app.api.v1.endpoints import  search, qa

api_router = APIRouter()

# Auth is handled by app/api/routes/auth.py (mounted directly in main.py) — not here.

api_router.include_router(search.router, prefix="/search", tags=["search"])
api_router.include_router(qa.router, prefix="/qa", tags=["qa"])