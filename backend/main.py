"""
三条ものづくりノート - バックエンド API
FastAPI + Vertex AI (Gemini) + Supabase + GCS + ffmpeg
"""

from typing import Any, Dict

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import advice, health, long_videos, media, records, users, video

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

app.include_router(health.router)
app.include_router(users.router)
app.include_router(records.router)
app.include_router(video.router)
app.include_router(media.router)
app.include_router(advice.router)
app.include_router(long_videos.router)


@app.get("/")
def root() -> Dict[str, Any]:
    return {"message": "三条ものづくりノート API", "status": "ok"}
