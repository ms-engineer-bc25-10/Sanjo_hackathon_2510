"""
三条ものづくりノート - バックエンド API
FastAPI + Vertex AI (Gemini) + Supabase + GCS + ffmpeg
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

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
def root():
    return {"message": "三条ものづくりノート API", "status": "ok"}


@app.get("/health")
def health():
    return {"status": "healthy"}
