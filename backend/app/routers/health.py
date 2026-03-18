import os
from typing import Any, Dict

from fastapi import APIRouter, Depends
from google.cloud import storage
from sqlalchemy import text
from sqlalchemy.orm import Session
from supabase import create_client

from app.database import get_db

router = APIRouter()


@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}


@router.get("/supabase/health")
def supabase_health() -> Dict[str, Any]:
    """Supabase との疎通確認用エンドポイント。"""
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")
    if not url or not key:
        return {
            "status": "error",
            "error": "SUPABASE_URL / SUPABASE_SERVICE_KEY が設定されていません",
        }
    client = create_client(url, key)
    try:
        result = client.table("healthcheck").select("*").limit(1).execute()
        rows = getattr(result, "data", []) or []
        return {"status": "ok", "row_count": len(rows)}
    except Exception as e:  # noqa: BLE001
        return {"status": "error", "error": str(e)}


@router.get("/gcs/health")
def gcs_health() -> Dict[str, Any]:
    """GCS との疎通確認用エンドポイント。"""
    bucket_name = os.getenv("GCS_BUCKET")
    try:
        client = storage.Client()
        blobs = list(client.list_blobs(bucket_name, max_results=1))
        return {
            "status": "ok",
            "bucket": bucket_name,
            "object_count_sample": len(blobs),
        }
    except Exception as e:  # noqa: BLE001
        return {"status": "error", "error": str(e)}
