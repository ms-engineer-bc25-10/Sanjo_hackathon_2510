"""
三条ものづくりノート - バックエンド API
FastAPI + Vertex AI (Gemini) + Supabase + GCS + ffmpeg
"""

import os
from typing import Any, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from google.cloud import storage
from supabase import Client, create_client


def get_supabase_client() -> Client:
    """
    環境変数から Supabase クライアントを生成する。
    .env (.env.example) に設定した SUPABASE_URL / SUPABASE_SERVICE_KEY を利用。
    """
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")
    if not url or not key:
        raise RuntimeError("SUPABASE_URL / SUPABASE_SERVICE_KEY が設定されていません")
    return create_client(url, key)


app = FastAPI(
    title="三条ものづくりノート API",
    description="Chromebook向け動画撮影ナビ・編集支援",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root() -> Dict[str, Any]:
    return {"message": "三条ものづくりノート API", "status": "ok"}


@app.get("/health")
def health() -> Dict[str, str]:
    return {"status": "healthy"}


@app.get("/supabase/health")
def supabase_health() -> Dict[str, Any]:
    """
    Supabase との疎通確認用エンドポイント。

    前提:
      - Supabase 側に `healthcheck` テーブルが存在すること
        例:
          create table if not exists healthcheck (
            id bigserial primary key,
            created_at timestamptz default now()
          );
          insert into healthcheck default values;
    """
    client = get_supabase_client()

    try:
        result = client.table("healthcheck").select("*").limit(1).execute()
        rows = getattr(result, "data", []) or []
        return {
            "status": "ok",
            "row_count": len(rows),
        }
    except Exception as e:  # noqa: BLE001
        return {
            "status": "error",
            "error": str(e),
        }


@app.get("/gcs/health")
def gcs_health() -> Dict[str, Any]:
    """GCS との疎通確認用エンドポイント。"""
    bucket_name = os.getenv("GCS_BUCKET")
    try:
        client = storage.Client()
        blobs = list(client.list_blobs(bucket_name, max_results=1))
        return {"status": "ok", "bucket": bucket_name, "object_count_sample": len(blobs)}
    except Exception as e:  # noqa: BLE001
        return {"status": "error", "error": str(e)}
