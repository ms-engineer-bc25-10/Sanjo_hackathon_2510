import logging
import os
import tempfile
import uuid
from datetime import datetime
from typing import List

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.models import (
    LongVideo,
    Record,
    ShortVideo,
    VideoStatusEnum,
)
from app.services.video_editor import (
    _concat_clips,
    _download_from_gcs,
    _upload_to_gcs,
)

logger = logging.getLogger(__name__)


def generate_long_video(user_id: str, fiscal_year: int) -> None:
    """年度分のショート動画を結合してものがたり動画を生成する"""
    db: Session = SessionLocal()
    try:
        _generate_long_video_inner(user_id, fiscal_year, db)
    finally:
        db.close()


def _generate_long_video_inner(user_id: str, fiscal_year: int, db: Session) -> None:
    # LongVideoレコードを取得または作成
    long_video = (
        db.query(LongVideo)
        .filter(
            LongVideo.user_id == user_id,
            LongVideo.fiscal_year == fiscal_year,
        )
        .first()
    )
    # 年度動画がない場合
    if long_video is None:
        long_video = LongVideo(
            user_id=user_id,
            fiscal_year=fiscal_year,
            status=VideoStatusEnum.processing,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        db.add(long_video)
        db.flush()
    # 年度動画がある場合
    else:
        long_video.status = VideoStatusEnum.processing
        long_video.error_message = None
        long_video.updated_at = datetime.now()
    db.commit()

    try:
        # 対象年度のショート動画をactivity_date昇順で取得
        short_videos = (
            db.query(ShortVideo)
            .join(Record, ShortVideo.record_id == Record.record_id)
            .filter(
                Record.user_id == user_id,
                Record.fiscal_year == fiscal_year,
                ShortVideo.status == VideoStatusEnum.done,
                ShortVideo.gcs_path.isnot(None),
            )
            .order_by(Record.activity_date.asc())  # 古い順に並べる
            .all()
        )

        if not short_videos:
            raise ValueError("結合できるショート動画がありません")

        with tempfile.TemporaryDirectory() as tmpdir:  # 一時フォルダを作成・自動削除
            clip_paths: List[str] = []

            for i, sv in enumerate(short_videos):
                local_path = os.path.join(tmpdir, f"short_{i}.mp4")
                _download_from_gcs(sv.gcs_path, local_path)
                clip_paths.append(local_path)

            # 結合
            concat_path = os.path.join(tmpdir, "long_concat.mp4")
            _concat_clips(clip_paths, concat_path)

            # GCSにアップロード
            dest = f"long_videos/{user_id}/{fiscal_year}/{uuid.uuid4()}.mp4"
            gcs_url = _upload_to_gcs(concat_path, dest)

        # DB更新
        long_video.gcs_path = gcs_url
        long_video.status = VideoStatusEnum.done
        long_video.updated_at = datetime.now()
        db.commit()
        logger.info(
            "ものがたり動画生成完了: user_id=%s fiscal_year=%s", user_id, fiscal_year
        )

    except Exception as e:
        logger.exception(
            "ものがたり動画生成失敗: user_id=%s fiscal_year=%s", user_id, fiscal_year
        )
        long_video.status = VideoStatusEnum.failed
        long_video.error_message = str(e)
        long_video.updated_at = datetime.now()
        db.commit()
        raise
