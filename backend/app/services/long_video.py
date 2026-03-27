import logging
import os
import tempfile
import uuid
from datetime import datetime
from pathlib import Path
from typing import List

from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.models import (
    LongVideo,
    Record,
    ShortVideo,
    User,
    VideoStatusEnum,
)
from app.services.video_editor import (
    _concat_clips,
    _download_from_gcs,
    _run_ffmpeg,
    _upload_to_gcs,
)

logger = logging.getLogger(__name__)

ASSETS_DIR = Path(os.getenv("ASSETS_DIR", "/app/assets"))
TITLE_MP4 = str(ASSETS_DIR / "long_videos" / "title.mp4")
ENDING_MP4 = str(ASSETS_DIR / "long_videos" / "ending.mp4")


def _calc_grade_at_fiscal_year(
    entrance_year: int | None,
    fiscal_year: int,
) -> str:
    if entrance_year is None:
        return ""
    grade = fiscal_year - entrance_year + 1
    if grade < 1 or grade > 6:
        return ""
    return f"{grade}年生"


def _make_long_video_title_clip(
    display_name: str,
    fiscal_year: int,
    grade_text: str,
    base_title_mp4: str,
    dst: str,
) -> None:
    font = os.getenv(
        "TITLE_FONT",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    )

    def esc(t: str) -> str:
        return t.replace("\\", "\\\\").replace("'", "\\'").replace(":", "\\:")

    vf = ",".join(
        [
            "setsar=1",
            # 名前（上）
            f"drawtext=fontfile={font}:text='{esc(display_name)}':"
            f"fontcolor=#3d0000:fontsize=120:x=(w-text_w)/2:y=(h/2)-100",
            # 学年（中）
            *(
                [
                    f"drawtext=fontfile={font}:text='{esc(grade_text)}':"
                    f"fontcolor=#3d0000:fontsize=100:x=(w-text_w)/2:y=(h/2)+70"
                ]
                if grade_text
                else []
            ),
            # 年度（下）
            f"drawtext=fontfile={font}:text='{esc(str(fiscal_year))}年度':"
            f"fontcolor=#885645:fontsize=80:x=(w-text_w)/2:y=(h/2)+230",
        ]
    )

    _run_ffmpeg(
        [
            "-i",
            base_title_mp4,
            "-vf",
            vf,
            "-c:v",
            "libx264",
            "-c:a",
            "aac",
            "-pix_fmt",
            "yuv420p",
            dst,
        ]
    )


def _convert_to_horizontal(src: str, dst: str) -> None:
    """動画を1920x1080横型に変換する。音声がない場合は無音を追加する"""
    from app.services.video_editor import _has_audio_stream

    scale_filter = (
        "scale=1920:1080:force_original_aspect_ratio=decrease,"
        "pad=1920:1080:(ow-iw)/2:(oh-ih)/2,"
        "setsar=1"
    )

    if _has_audio_stream(src):
        _run_ffmpeg(
            [
                "-i",
                src,
                "-vf",
                scale_filter,
                "-c:v",
                "libx264",
                "-c:a",
                "aac",
                "-pix_fmt",
                "yuv420p",
                dst,
            ]
        )
    else:
        _run_ffmpeg(
            [
                "-i",
                src,
                "-f",
                "lavfi",
                "-i",
                "aevalsrc=0",
                "-filter_complex",
                f"[0:v]{scale_filter}[v];"
                "[1:a]aformat=sample_rates=44100:channel_layouts=stereo[a]",
                "-map",
                "[v]",
                "-map",
                "[a]",
                "-c:v",
                "libx264",
                "-c:a",
                "aac",
                "-pix_fmt",
                "yuv420p",
                "-shortest",
                dst,
            ]
        )


def generate_long_video(user_id: str, fiscal_year: int) -> None:
    """年度分のショート動画を結合してものがたり動画を生成する"""
    db: Session = SessionLocal()
    try:
        _generate_long_video_inner(user_id, fiscal_year, db)
    finally:
        db.close()


def _generate_long_video_inner(user_id: str, fiscal_year: int, db: Session) -> None:
    # ユーザー取得
    user = db.query(User).filter(User.user_id == user_id).first()
    if user is None:
        raise ValueError(f"User {user_id} が見つかりません")

    # 学年計算データ
    grade_text = _calc_grade_at_fiscal_year(
        entrance_year=user.entrance_year,
        fiscal_year=fiscal_year,
    )

    # LongVideoレコードを取得または作成
    long_video = (
        db.query(LongVideo)
        .filter(
            LongVideo.user_id == user_id,
            LongVideo.fiscal_year == fiscal_year,
        )
        .first()
    )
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
            .order_by(Record.activity_date.asc())
            .all()
        )

        if not short_videos:
            raise ValueError("結合できるショート動画がありません")

        with tempfile.TemporaryDirectory() as tmpdir:
            clip_paths: List[str] = []

            # タイトル（テキスト合成）
            title_clip = os.path.join(tmpdir, "title_final.mp4")
            _make_long_video_title_clip(
                display_name=user.display_name,
                fiscal_year=fiscal_year,
                grade_text=grade_text,
                base_title_mp4=TITLE_MP4,
                dst=title_clip,
            )
            clip_paths.append(title_clip)

            # サムネイル生成（タイトルクリップの0.5秒目を切り出し）
            thumbnail_path = os.path.join(tmpdir, "thumbnail.jpg")
            _run_ffmpeg(
                [
                    "-i",
                    title_clip,
                    "-ss",
                    "0.5",
                    "-vframes",
                    "1",
                    "-q:v",
                    "2",
                    thumbnail_path,
                ]
            )
            thumbnail_dest = f"long_videos/{user_id}/{fiscal_year}/thumbnail.jpg"
            thumbnail_url = _upload_to_gcs(thumbnail_path, thumbnail_dest)

            # ショート動画（横型に変換）
            for i, sv in enumerate(short_videos):
                raw_path = os.path.join(tmpdir, f"short_raw_{i}.mp4")
                converted_path = os.path.join(tmpdir, f"short_{i}.mp4")
                _download_from_gcs(sv.gcs_path, raw_path)
                _convert_to_horizontal(raw_path, converted_path)
                clip_paths.append(converted_path)

            # エンディング（無音追加）
            ending_clip = os.path.join(tmpdir, "ending_final.mp4")
            _convert_to_horizontal(ENDING_MP4, ending_clip)
            clip_paths.append(ending_clip)

            # 結合
            concat_path = os.path.join(tmpdir, "long_concat.mp4")
            _concat_clips(clip_paths, concat_path)

            # GCSにアップロード
            dest = f"long_videos/{user_id}/{fiscal_year}/{uuid.uuid4()}.mp4"
            gcs_url = _upload_to_gcs(concat_path, dest)

        long_video.gcs_path = gcs_url
        long_video.thumbnail_url = thumbnail_url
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
