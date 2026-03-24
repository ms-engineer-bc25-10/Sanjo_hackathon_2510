"""
video.py — ショート動画ルーター

エンドポイント:
  POST /records/{record_id}/short-video/generate  … 動画生成をバックグラウンドで開始
  GET  /records/{record_id}/short-video  … 生成ステータス・URL を取得
"""

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Record, ShortVideo, VideoStatusEnum
from app.schemas.schemas import ShortVideoGenerateResponse, ShortVideoResponse
from app.services.video_editor import generate_short_video

router = APIRouter()


# ----------------------
# POST /records/{record_id}/short-video（ショート動画生成をキュー）
# ----------------------
@router.post(
    "/records/{record_id}/short-video/generate",
    response_model=ShortVideoGenerateResponse,
    status_code=202,
)
def trigger_short_video(
    record_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    force: bool = Query(False),
):
    record = db.query(Record).filter(Record.record_id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    # 処理中の場合は重複実行しない（force=true の場合はスキップ）
    short_video = db.query(ShortVideo).filter(ShortVideo.record_id == record_id).first()
    if not force and short_video and short_video.status == VideoStatusEnum.processing:
        return ShortVideoGenerateResponse(status=VideoStatusEnum.processing)

    background_tasks.add_task(generate_short_video, record_id)
    return ShortVideoGenerateResponse(status=VideoStatusEnum.processing)


# ----------------------
# GET /records/{record_id}/short-video（ステータス・URL を取得）
# ----------------------
@router.get(
    "/records/{record_id}/short-video",
    response_model=ShortVideoResponse,
)
def get_short_video(record_id: str, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.record_id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    short_video = db.query(ShortVideo).filter(ShortVideo.record_id == record_id).first()
    if not short_video:
        raise HTTPException(
            status_code=404, detail="ショート動画がまだ作成されていません"
        )

    return ShortVideoResponse(
        status=short_video.status,
        video_url=short_video.gcs_path,  # TODO: gs:// → 署名付き URL への変換
    )
