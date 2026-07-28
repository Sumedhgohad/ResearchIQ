"""
Centralized application settings, loaded from environment variables.

Uses pydantic-settings so config is validated at startup and can be
overridden via a .env file (see .env.example for the full list of
expected variables). No values are hardcoded here besides sane defaults
for local development.
"""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # General
    PROJECT_NAME: str = "Centralized Research Paper Knowledge System"
    VERSION: str = "0.1.0"
    API_V1_PREFIX: str = "/api/v1"

    # Database
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/research_papers"

    # JWT auth (used later)
    SECRET_KEY: str = "change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    # AWS S3 (used later)
    AWS_ACCESS_KEY_ID: str = ""
    AWS_SECRET_ACCESS_KEY: str = ""
    AWS_S3_BUCKET_NAME: str = ""
    AWS_REGION: str = "ap-south-1"

    # ChromaDB (used later)
    CHROMA_DB_PATH: str = "./chroma_data"

    # Gemini LLM (used later)
    GEMINI_API_KEY: str = ""

    class Config:
        env_file = ".env"


settings = Settings()
