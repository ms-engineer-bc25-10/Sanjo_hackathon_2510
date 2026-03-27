from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import (
    LongVideo,
    Record,
    RecordSkill,
    RecordTag,
    Skill,
    Tag,
    User,
    VideoStatusEnum,
)
from app.schemas.schemas import (
    LocationCount,
    LongVideoGenerateRequest,
    LongVideoGenerateResponse,
    LongVideoListItem,
    LongVideoResponse,
)
from app.services.long_video import generate_long_video

router = APIRouter()


# ----------------------
# GET /users/{user_id}/long-videos/list ものがたり動画一覧取得
# ----------------------
@router.get("/users/{user_id}/long-videos/list", response_model=list[LongVideoListItem])
def list_long_videos(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="ユーザーが見つかりません")

    long_videos = (
        db.query(LongVideo)
        .filter(
            LongVideo.user_id == user_id,
            LongVideo.status == VideoStatusEnum.done,
        )
        .order_by(LongVideo.fiscal_year.desc())
        .all()
    )

    result = []
    for lv in long_videos:
        total = (
            db.query(Record)
            .filter(Record.user_id == user_id, Record.fiscal_year == lv.fiscal_year)
            .count()
        )
        result.append(
            LongVideoListItem(
                fiscal_year=lv.fiscal_year,
                thumbnail_url=lv.thumbnail_url,
                status=lv.status,
                total_experiences=total,
            )
        )
    return result


# ----------------------
# POST /users/{user_id}/long-videos/generate ものがたり動画の生成
# ----------------------
@router.post(
    "/users/{user_id}/long-videos/generate",
    response_model=LongVideoGenerateResponse,
)
def start_long_video_generation(
    user_id: str,
    body: LongVideoGenerateRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="ユーザーが見つかりません")

    background_tasks.add_task(generate_long_video, user_id, body.fiscal_year)

    return LongVideoGenerateResponse(status=VideoStatusEnum.processing)


# ----------------------
# GET /users/{user_id}/long-videos?fiscal_year=2025　ものがたり年度画面のデータ取得
# ----------------------
@router.get("/users/{user_id}/long-videos", response_model=LongVideoResponse)
def get_long_video(
    user_id: str,
    fiscal_year: int,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.user_id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="ユーザーが見つかりません")

    long_video = (
        db.query(LongVideo)
        .filter(
            LongVideo.user_id == user_id,
            LongVideo.fiscal_year == fiscal_year,
        )
        .first()
    )

    if not long_video:
        raise HTTPException(status_code=404, detail="動画が見つかりません")

    # 対象年度のrecordsを取得
    records = (
        db.query(Record)
        .filter(
            Record.user_id == user_id,
            Record.fiscal_year == fiscal_year,
        )
        .all()
    )
    record_ids = [r.record_id for r in records]

    # 場所別集計
    location_counts = LocationCount()
    for r in records:
        location_counts.total += 1
        if r.location.value == "school":
            location_counts.school += 1
        elif r.location.value == "local":
            location_counts.local += 1
        elif r.location.value == "home":
            location_counts.home += 1

    # スキル上位3つ
    skill_rows = (
        db.query(Skill.skill_name, func.count(RecordSkill.skill_id).label("cnt"))
        .join(RecordSkill, Skill.skill_id == RecordSkill.skill_id)
        .filter(RecordSkill.record_id.in_(record_ids))
        .group_by(Skill.skill_name)
        .order_by(func.count(RecordSkill.skill_id).desc())
        .limit(3)
        .all()
    )
    top_skills = [row.skill_name for row in skill_rows]

    # タグ上位3つ
    tag_rows = (
        db.query(Tag.tag_name, func.count(RecordTag.tag_id).label("cnt"))
        .join(RecordTag, Tag.tag_id == RecordTag.tag_id)
        .filter(RecordTag.record_id.in_(record_ids))
        .group_by(Tag.tag_name)
        .order_by(func.count(RecordTag.tag_id).desc())
        .limit(3)
        .all()
    )
    top_tags = [row.tag_name for row in tag_rows]

    return LongVideoResponse(
        status=long_video.status,
        video_url=long_video.gcs_path,
        thumbnail_url=long_video.thumbnail_url,
        fiscal_year=long_video.fiscal_year,
        location_counts=location_counts,
        top_skills=top_skills,
        top_tags=top_tags,
    )
