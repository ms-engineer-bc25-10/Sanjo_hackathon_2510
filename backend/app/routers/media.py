from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Media, MediaTypeEnum, Record
from app.schemas.schemas import MediaResponse, MediaUploadResponse
from app.services.gcs import upload_file

router = APIRouter()


# ----------------------
# POST /records/{record_id}/media
# ----------------------
@router.post("/records/{record_id}/media", response_model=MediaUploadResponse)
async def upload_media(
    record_id: str,
    media_type: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    # 記録の存在確認
    record = db.query(Record).filter(Record.record_id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    # media_typeのバリデーション
    try:
        media_type_enum = MediaTypeEnum(media_type)
    except ValueError:
        raise HTTPException(status_code=400, detail="media_typeが不正です")

    # ファイル拡張子を取得
    filename = file.filename or "file"
    ext = filename.rsplit(".", 1)[-1] if "." in filename else "jpg"

    # GCS保存パスを生成
    destination_path = f"experiences/{record_id}/{media_type}.{ext}"

    # ① GCSアップロード失敗時のエラーハンドリング
    file_bytes = await file.read()
    try:
        gcs_url = upload_file(
            file_bytes,
            destination_path,
            file.content_type or "application/octet-stream",
        )
    except Exception:
        raise HTTPException(
            status_code=500, detail="ファイルのアップロードに失敗しました"
        )

    # ② 同じmedia_typeが既にあれば上書き、なければ新規作成
    existing = (
        db.query(Media)
        .filter(
            Media.record_id == record_id,
            Media.media_type == media_type_enum,
        )
        .first()
    )

    if existing:
        existing.gcs_path = gcs_url
        existing.created_at = datetime.now()
        db.commit()
        db.refresh(existing)
        return MediaUploadResponse(media_id=existing.media_id)
    else:
        media = Media(
            record_id=record_id,
            media_type=media_type_enum,
            gcs_path=gcs_url,
            created_at=datetime.now(),
        )
        db.add(media)
        db.commit()
        db.refresh(media)

        return MediaUploadResponse(media_id=media.media_id)


# ----------------------
# GET /records/{record_id}/media　体験に紐づくメディア取得
# ----------------------
@router.get("/records/{record_id}/media", response_model=List[MediaResponse])
def get_media(record_id: str, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.record_id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    media_list = db.query(Media).filter(Media.record_id == record_id).all()

    return [
        MediaResponse(
            media_type=m.media_type,
            gcs_path=m.gcs_path,
            thumbnail_url=m.thumbnail_url,
        )
        for m in media_list
    ]
