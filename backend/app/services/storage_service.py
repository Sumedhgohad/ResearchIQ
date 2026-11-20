# backend/app/services/storage_service.py
"""
Google Cloud Storage service for uploading paper PDFs.

Isolated from routes/models — this module only knows how to talk to GCS.
Credentials are loaded explicitly from the service-account JSON file at
settings.GOOGLE_APPLICATION_CREDENTIALS, rather than relying on Application
Default Credentials (ADC) auto-discovery, since ADC only looks at the raw
OS environment variable, not values loaded via pydantic-settings from .env.
"""

import os
import uuid

from google.cloud import storage
from google.oauth2 import service_account

from app.core.config import settings

# Resolve the credentials path relative to the backend project root, not
# whatever directory the process happens to be launched from — this is
# what fixes DefaultCredentialsError when GOOGLE_APPLICATION_CREDENTIALS
# is a relative path like "./gcp-service-account.json".
# This file lives at backend/app/services/storage_service.py, so we need
# to go up three directories (services -> app -> backend) to reach the root.
_BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_CREDENTIALS_PATH = os.path.join(_BACKEND_ROOT, settings.GOOGLE_APPLICATION_CREDENTIALS)

_credentials = service_account.Credentials.from_service_account_file(_CREDENTIALS_PATH)

# Client is created once per process and reused across calls.
_storage_client = storage.Client(credentials=_credentials, project=_credentials.project_id)


def upload_pdf_to_gcs(file_bytes: bytes, original_filename: str) -> str:
    """
    Upload a PDF's bytes to the configured GCS bucket.

    Generates a unique object name (to avoid collisions/overwrites) while
    preserving the original filename for readability. Returns the GCS
    object path (e.g. "papers/<uuid>_<filename>.pdf"), which the caller is
    responsible for saving into Paper.file_url.

    Does NOT touch the database or any Paper/route code — the caller
    decides what to do with the returned path.
    """
    bucket = _storage_client.bucket(settings.GCS_BUCKET_NAME)

    object_name = f"papers/{uuid.uuid4()}_{original_filename}"
    blob = bucket.blob(object_name)

    blob.upload_from_string(file_bytes, content_type="application/pdf")

    return object_name