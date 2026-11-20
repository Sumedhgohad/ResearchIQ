from fastapi import FastAPI

from app.core.config import settings

from app.api.routes.auth import router as auth_router
from app.api.routes.papers import router as papers_router
from app.api.routes.search import router as search_router
from app.api.routes.rag import router as rag_router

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

app.include_router(search_router, prefix=f"{settings.API_V1_PREFIX}/search", tags=["search"])

app.include_router(rag_router, prefix=f"{settings.API_V1_PREFIX}/rag", tags=["rag"])

from app.api.routes.gcs_test import router as gcs_test_router
# ...
app.include_router(gcs_test_router, prefix=settings.API_V1_PREFIX, tags=["gcs-test (temporary)"])


@app.get("/health")
def health_check():
    return {"status": "ok"}