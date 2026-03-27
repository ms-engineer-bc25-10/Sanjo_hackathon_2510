from datetime import date, datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import distinct
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import (
    Media,
    MediaTypeEnum,
    Record,
    RecordSkill,
    RecordTag,
    ShortVideo,
    Skill,
    Tag,
)
from app.schemas.schemas import (
    RecordCreate,
    RecordCreateResponse,
    RecordDetail,
    RecordListItem,
    RecordUpdate,
)

router = APIRouter()


def get_fiscal_year(activity_date: date) -> int:
    """体験日から年度を自動計算"""
    if activity_date.month >= 4:
        return activity_date.year
    return activity_date.year - 1


# ----------------------
# POST /records(体験を記録)
# ----------------------
@router.post("/records", response_model=RecordCreateResponse)
def create_record(body: RecordCreate, db: Session = Depends(get_db)):
    record = Record(
        user_id=body.user_id,  # TODO: 認証導入したらcurrent_userから取得
        fiscal_year=get_fiscal_year(body.activity_date),
        activity_date=body.activity_date,
        location=body.location,
        location_detail=body.location_detail,
        activity_name=body.activity_name,
        reflection=body.reflection,
        bgm_type=body.bgm_type,
        created_at=datetime.now(),
        updated_at=datetime.now(),
    )

    db.add(record)
    db.flush()  # record_id取得

    # skills
    for skill_id in body.skill_ids:
        db.add(RecordSkill(record_id=record.record_id, skill_id=skill_id))

    # tags
    for tag_id in body.tag_ids:
        db.add(RecordTag(record_id=record.record_id, tag_id=tag_id))

    db.commit()
    db.refresh(record)

    return RecordCreateResponse(record_id=record.record_id)


# ----------------------
# GET /records（体験記録一覧を取得）
# ----------------------
# ----------------------
# GET /users/{user_id}/fiscal-years（ユーザーの年度一覧を取得）
# ----------------------
@router.get("/users/{user_id}/fiscal-years", response_model=List[int])
def get_fiscal_years(user_id: str, db: Session = Depends(get_db)):
    rows = (
        db.query(distinct(Record.fiscal_year))
        .filter(Record.user_id == user_id)
        .order_by(Record.fiscal_year.desc())
        .all()
    )
    return [row[0] for row in rows]


@router.get("/records", response_model=List[RecordListItem])
def get_records(
    user_id: str,
    fiscal_year: Optional[int] = None,
    db: Session = Depends(get_db),
):
    query = db.query(Record).filter(Record.user_id == user_id)

    if fiscal_year:
        query = query.filter(Record.fiscal_year == fiscal_year)

    records = query.order_by(Record.activity_date.desc()).all()

    result = []

    for record in records:
        after_media = (
            db.query(Media)
            .filter(
                Media.record_id == record.record_id,
                Media.media_type == MediaTypeEnum.after,
            )
            .first()
        )

        result.append(
            RecordListItem(
                record_id=record.record_id,
                activity_name=record.activity_name,
                activity_date=record.activity_date,
                after_image_url=after_media.gcs_path if after_media else None,
            )
        )

    return result


# ----------------------
# GET /records/{record_id}（体験記録詳細を取得）
# ----------------------
@router.get("/records/{record_id}", response_model=RecordDetail)
def get_record(record_id: str, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.record_id == record_id).first()

    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    skills = (
        db.query(Skill)
        .join(RecordSkill)
        .filter(RecordSkill.record_id == record_id)
        .all()
    )

    tags = db.query(Tag).join(RecordTag).filter(RecordTag.record_id == record_id).all()

    short_video = db.query(ShortVideo).filter(ShortVideo.record_id == record_id).first()

    return RecordDetail(
        record_id=record.record_id,
        activity_name=record.activity_name,
        activity_date=record.activity_date,
        location=record.location,
        location_detail=record.location_detail,
        reflection=record.reflection,
        skills=[s.skill_name for s in skills],
        tags=[t.tag_name for t in tags],
        short_video_url=(
            short_video.gcs_path if short_video else None
        ),  # TODO: gcs_path (gs://) をURLに変換する処理を追加
        short_video_status=short_video.status if short_video else None,
    )


# ----------------------
# PUT /records/{record_id}（体験記録の感想を更新）
# ----------------------
@router.put("/records/{record_id}")
def update_record(record_id: str, body: RecordUpdate, db: Session = Depends(get_db)):
    record = db.query(Record).filter(Record.record_id == record_id).first()

    if not record:
        raise HTTPException(status_code=404, detail="記録が見つかりません")

    if body.reflection is not None:
        record.reflection = body.reflection

    record.updated_at = datetime.now()

    db.commit()

    return {"status": "updated"}
