from fastapi import FastAPI

from app.core.config import settings

from app.api.routes.auth import router as auth_router
from app.api.routes.papers import router as papers_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
)
app.include_router(
    auth_router,
    prefix=f"{settings.API_V1_PREFIX}/auth",
    tags=["auth"],
)

app.include_router(papers_router, prefix=f"{settings.API_V1_PREFIX}/papers", tags=["papers"])




@app.get("/health")
def health_check():
    return {"status": "ok"}