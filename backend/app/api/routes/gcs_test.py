# backend/app/api/routes/gcs_test.py
"""
TEMPORARY GCS connectivity test route.

Verifies that the app can authenticate to Google Cloud Storage using the
service-account JSON (via GOOGLE_APPLICATION_CREDENTIALS) and that the
configured bucket is reachable at the object level (list_blobs), matching
the actual "Storage Object User" role granted to the service account —
NOT a bucket-metadata check (bucket.exists()), which requires a broader
permission the service account was never granted.

Not tied to auth, PostgreSQL, or the real paper upload route — safe to
delete once verified.

Delete this file and its one-line registration in main.py once you've
confirmed GCS connectivity.
"""

from fastapi import APIRouter, HTTPException, status
from google.api_core.exceptions import NotFound, Forbidden

from app.core.config import settings
from app.services.storage_service import _storage_client, _credentials

router = APIRouter()


@router.get("/gcs-test")
def test_gcs_connection():
    """
    Check that the configured GCS bucket is reachable with current credentials,
    using an object-level call (list_blobs) consistent with the Storage Object
    User role, rather than a bucket-metadata call.
    """
    try:
        bucket = _storage_client.bucket(settings.GCS_BUCKET_NAME)

        # list_blobs with max_results=1 only requires storage.objects.list,
        # which Storage Object User grants — unlike bucket.exists(), which
        # requires storage.buckets.get.
        list(bucket.list_blobs(max_results=1))

        return {
            "status": "connected",
            "bucket_name": settings.GCS_BUCKET_NAME,
            "service_account_email": _credentials.service_account_email,
            "project_id": _credentials.project_id,
        }

    except Forbidden:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Authenticated, but service account lacks permission on this bucket",
        )
    except NotFound:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Bucket '{settings.GCS_BUCKET_NAME}' not found",
        )