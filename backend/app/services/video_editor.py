"""
video_editor.py — ショート動画を生成するサービス

フロー:
  1. GCS からメディア（画像 or 動画）をローカル tmp にダウンロード
  2. ffmpeg で各クリップを 480p MP4 に変換（画像なら 3 秒ループ）
  3. 先頭に活動名タイトルクリップ（3 秒・濃紺背景）を追加
  4. before → process → after の順にクリップを結合
  5. BGM を重ねる（bgm_type != none の場合）
  6. 完成動画を GCS にアップロード
  7. DB の ShortVideo ステータスを更新
"""

import logging
import os
import subprocess
import tempfile
import uuid
from datetime import datetime
from pathlib import Path
from typing import List, Optional

from google.cloud import storage
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.models import (
    BgmTypeEnum,
    Media,
    MediaTypeEnum,
    Record,
    ShortVideo,
    VideoStatusEnum,
)

logger = logging.getLogger(__name__)

# BGM ファイルは Docker コンテナ内 /app/bgm/ に配置
BGM_DIR = Path(os.getenv("BGM_DIR", "/app/bgm"))
GCS_BUCKET = os.getenv("GCS_BUCKET", "")

# 画像を動画化する際のクリップ秒数
IMAGE_CLIP_DURATION = 3

# 横型動画スケールフィルター（16:9 / 1280x720 / アスペクト比保持パディング）
SCALE_FILTER = (
    "scale=1280:720:force_original_aspect_ratio=decrease,"
    "pad=1280:720:(ow-iw)/2:(oh-ih)/2,"
    "setsar=1"
)

# before/after 画像用フィルター（SCALE_FILTERと同一）
SCALE_FILTER_IMAGE = SCALE_FILTER

# タイトルクリップ設定（Dockerfile で fonts-noto-cjk を apt install しておくこと）
TITLE_BG_COLOR = "0x1a2a4a"
TITLE_DURATION = 3
TITLE_FONT = os.getenv(
    "TITLE_FONT",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
)
# タイトル背景画像（backend/assets/short_video_title_bg.jpg を配置）
TITLE_BG_IMAGE = os.getenv("TITLE_BG_IMAGE", "/app/assets/short_video_title_bg.jpg")


# ---------------------------------------------------------------------------
# GCS ヘルパー
# ---------------------------------------------------------------------------


def _gcs_client() -> storage.Client:
    return storage.Client()


def _parse_gcs_path(gcs_path: str):
    """GCS パスを (bucket_name, blob_name) に分解する。
    gs://bucket/... または https://storage.googleapis.com/bucket/... 形式に対応。
    """
    if gcs_path.startswith("gs://"):
        parts = gcs_path[5:].split("/", 1)
        bucket = parts[0]
        blob = parts[1] if len(parts) > 1 else ""
        return bucket, blob
    if gcs_path.startswith("https://storage.googleapis.com/"):
        path = gcs_path[len("https://storage.googleapis.com/") :]
        parts = path.split("/", 1)
        bucket = parts[0]
        blob = parts[1] if len(parts) > 1 else ""
        return bucket, blob
    raise ValueError(f"GCS パスが不正: {gcs_path}")


def _download_from_gcs(gcs_path: str, local_path: str) -> None:
    bucket_name, blob_name = _parse_gcs_path(gcs_path)
    client = _gcs_client()
    bucket = client.bucket(bucket_name)
    blob = bucket.blob(blob_name)
    blob.download_to_filename(local_path)
    logger.info("Downloaded %s → %s", gcs_path, local_path)


def _upload_to_gcs(local_path: str, dest_blob_name: str) -> str:
    """アップロードして公開 HTTP URL を返す"""
    client = _gcs_client()
    bucket = client.bucket(GCS_BUCKET)
    blob = bucket.blob(dest_blob_name)
    blob.upload_from_filename(local_path)
    blob.make_public()
    public_url = blob.public_url
    logger.info("Uploaded %s → %s", local_path, public_url)
    return public_url


# ---------------------------------------------------------------------------
# ffmpeg ヘルパー
# ---------------------------------------------------------------------------


def _get_duration(path: str) -> float:
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        capture_output=True,
        text=True,
    )
    return float(result.stdout.strip() or 0)


def _run_ffmpeg(args: List[str]) -> None:
    cmd = ["ffmpeg", "-y", *args]
    logger.info("ffmpeg cmd: %s", " ".join(cmd))
    result = subprocess.run(cmd, capture_output=True, text=True)
    logger.info("ffmpeg stderr:\n%s", result.stderr[-3000:])
    if result.returncode != 0:
        raise RuntimeError(f"ffmpeg エラー:\n{result.stderr[-2000:]}")


def _is_image(path: str) -> bool:
    return Path(path).suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def _to_clip(
    src: str, dst: str, max_duration: Optional[float] = None, force_image: bool = False
) -> None:
    if force_image or _is_image(src):  # ← force_image を追加
        _run_ffmpeg(
            [
                "-loop",
                "1",
                "-i",
                src,
                "-f",
                "lavfi",
                "-i",
                "anullsrc=channel_layout=stereo:sample_rate=44100",
                "-t",
                str(IMAGE_CLIP_DURATION),
                "-vf",
                SCALE_FILTER_IMAGE,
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
        # 出力オプション -t で正確にカット（filter_complex の trim よりも信頼性が高い）
        # max_duration が指定されている場合:
        # 長ければカット、短ければ最終フレームで埋めて揃える
        has_audio = _has_audio_stream(src)
        src_dur = _get_duration(src)
        logger.warning(
            "_to_clip[video]: src=%s has_audio=%s src_dur=%.4f max_duration=%s",
            src,
            has_audio,
            src_dur,
            max_duration,
        )
        args: List[str] = ["-i", src]
        if not has_audio:
            args += [
                "-f",
                "lavfi",
                "-i",
                "anullsrc=channel_layout=stereo:sample_rate=44100",
            ]
        if max_duration is not None:
            if src_dur >= max_duration:
                # max_duration より長い → カット
                args += ["-t", str(max_duration), "-vf", SCALE_FILTER]
                if not has_audio:
                    args += ["-map", "0:v", "-map", "1:a"]
            else:
                # max_duration より短い → そのまま終わらせる（after へ繋ぐ）
                args += ["-vf", SCALE_FILTER]
                if not has_audio:
                    args += ["-map", "0:v", "-map", "1:a", "-shortest"]
        else:
            args += ["-vf", SCALE_FILTER]
            if not has_audio:
                args += ["-map", "0:v", "-map", "1:a", "-shortest"]
        args += [
            "-c:v",
            "libx264",
            "-c:a",
            "aac",
            "-preset",
            "fast",
            "-pix_fmt",
            "yuv420p",
            dst,
        ]
        _run_ffmpeg(args)
        logger.warning(
            "_to_clip[video]: dst_dur=%.4f (expected=%s)",
            _get_duration(dst),
            max_duration or src_dur,
        )


def _concat_clips(clip_paths: List[str], output: str) -> None:
    """複数クリップを順番に結合（concat filter 使用・異なるfpsに対応）"""
    for i, p in enumerate(clip_paths):
        logger.warning("_concat_clips: clip[%d]=%s dur=%.4f", i, p, _get_duration(p))
    n = len(clip_paths)
    inputs: List[str] = []
    for p in clip_paths:
        inputs += ["-i", p]
    filter_inputs = "".join(f"[{i}:v][{i}:a]" for i in range(n))
    filter_str = f"{filter_inputs}concat=n={n}:v=1:a=1[v][a]"
    _run_ffmpeg(
        [
            *inputs,
            "-filter_complex",
            filter_str,
            "-map",
            "[v]",
            "-map",
            "[a]",
            "-r",
            "25",
            "-c:v",
            "libx264",
            "-c:a",
            "aac",
            "-pix_fmt",
            "yuv420p",
            "-preset",
            "fast",
            output,
        ]
    )


def _has_audio_stream(video: str) -> bool:
    """動画ファイルに音声ストリームが含まれるか確認する"""
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "a",
            "-show_entries",
            "stream=codec_type",
            "-of",
            "csv=p=0",
            video,
        ],
        capture_output=True,
        text=True,
    )
    return bool(result.stdout.strip())


def _add_bgm(video: str, bgm: str, output: str) -> None:
    """元音声 + BGM（小音量）をミックスして動画に重ねる。元音声がない場合はBGMのみ"""
    video_dur = _get_duration(video)
    if _has_audio_stream(video):
        _run_ffmpeg(
            [
                "-i",
                video,
                "-stream_loop",
                "-1",
                "-i",
                bgm,
                "-filter_complex",
                "[0:a]volume=1.0[va];[1:a]volume=0.15[bgma];[va][bgma]amix=inputs=2:duration=first[aout]",
                "-map",
                "0:v:0",
                "-map",
                "[aout]",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "128k",
                "-t",
                str(video_dur),
                output,
            ]
        )
    else:
        _run_ffmpeg(
            [
                "-i",
                video,
                "-stream_loop",
                "-1",
                "-i",
                bgm,
                "-filter_complex",
                "[1:a]volume=0.15[aout]",
                "-map",
                "0:v:0",
                "-map",
                "[aout]",
                "-c:v",
                "copy",
                "-c:a",
                "aac",
                "-b:a",
                "128k",
                "-t",
                str(video_dur),
                output,
            ]
        )


def _wrap_title(title: str, max_chars: int = 9) -> list:
    """タイトルを指定文字数で折り返す（日本語対応）"""
    lines = []
    while len(title) > max_chars:
        lines.append(title[:max_chars])
        title = title[max_chars:]
    if title:
        lines.append(title)
    return lines


def _make_title_clip(title: str, dst: str) -> None:
    """タイトル背景画像に活動名を中央表示する 3 秒タイトルクリップを生成。
    TITLE_BG_IMAGE が存在する場合はその画像を背景に使用し、
    存在しない場合は濃紺の単色背景にフォールバックする。
    """
    char_count = len(title)
    if char_count <= 9:
        font_size = 120
    elif char_count <= 12:
        font_size = 90
    else:  # 15文字まで
        font_size = 75
    lines = [title]  # 常に1行
    line_height = font_size + 12
    total_height = line_height * len(lines)

    # 複数行の drawtext フィルターを生成
    drawtext_filters = []
    for i, line in enumerate(lines):
        escaped = line.replace("\\", "\\\\").replace("'", "\\'").replace(":", "\\:")
        y_expr = f"(h-{total_height})/2+{i * line_height}"
        drawtext_filters.append(
            f"drawtext=fontfile={TITLE_FONT}:"
            f"text='{escaped}':"
            f"fontcolor=0x1a2a4a:"
            f"fontsize={font_size}:"
            f"x=(w-text_w)/2:"
            f"y={y_expr}"
        )

    # 背景画像あり → scale+pad で 480x854 に合わせてからテキストを重ねる
    # 25fps で TITLE_DURATION 秒分のフレーム数を厳密に指定する
    title_frames = int(TITLE_DURATION * 25)

    use_image = Path(TITLE_BG_IMAGE).exists()
    if use_image:
        vf = f"{SCALE_FILTER}," + ",".join(drawtext_filters)
        _run_ffmpeg(
            [
                "-framerate",
                "25",
                "-loop",
                "1",
                "-i",
                TITLE_BG_IMAGE,
                "-f",
                "lavfi",
                "-i",
                "anullsrc=channel_layout=stereo:sample_rate=44100",
                "-vf",
                vf,
                "-frames:v",
                str(title_frames),
                "-r",
                "25",
                "-c:v",
                "libx264",
                "-c:a",
                "aac",
                "-shortest",
                "-pix_fmt",
                "yuv420p",
                dst,
            ]
        )
    else:
        # フォールバック: 単色背景
        vf = ",".join(drawtext_filters)
        _run_ffmpeg(
            [
                "-f",
                "lavfi",
                "-i",
                f"color=c={TITLE_BG_COLOR}:size=1280x720:rate=25",
                "-f",
                "lavfi",
                "-i",
                "anullsrc=channel_layout=stereo:sample_rate=44100",
                "-vf",
                vf,
                "-frames:v",
                str(title_frames),
                "-r",
                "25",
                "-c:v",
                "libx264",
                "-c:a",
                "aac",
                "-shortest",
                "-pix_fmt",
                "yuv420p",
                dst,
            ]
        )


def _get_bgm_path(bgm_type: BgmTypeEnum) -> Optional[str]:
    if bgm_type == BgmTypeEnum.none:
        return None
    path = BGM_DIR / f"{bgm_type.value}.mp3"
    if not path.exists():
        logger.warning("BGM ファイルが見つかりません: %s", path)
        return None
    return str(path)


# ---------------------------------------------------------------------------
# ショート動画生成
# ---------------------------------------------------------------------------


def generate_short_video(record_id: str) -> None:
    """
    1 件の体験記録からショート動画を生成して GCS に保存する。
    ShortVideo レコードのステータスを更新する。
    バックグラウンドタスクから呼ばれるため、独自の DB セッションを生成する。
    """
    db: Session = SessionLocal()
    try:
        _generate_short_video_inner(record_id, db)
    finally:
        db.close()


def _generate_short_video_inner(record_id: str, db: Session) -> None:
    # ShortVideo レコードを取得または作成
    short_video = db.query(ShortVideo).filter(ShortVideo.record_id == record_id).first()
    if short_video is None:
        short_video = ShortVideo(
            record_id=record_id,
            status=VideoStatusEnum.processing,
            created_at=datetime.now(),
            updated_at=datetime.now(),
        )
        db.add(short_video)
        db.flush()
    else:
        short_video.status = VideoStatusEnum.processing
        short_video.error_message = None
        short_video.updated_at = datetime.now()
    db.commit()

    try:
        record = db.query(Record).filter(Record.record_id == record_id).first()
        if record is None:
            raise ValueError(f"Record {record_id} が見つかりません")

        # メディアを before → process → after の順で取得
        ORDER = [MediaTypeEnum.before, MediaTypeEnum.process, MediaTypeEnum.after]
        media_list = db.query(Media).filter(Media.record_id == record_id).all()
        media_list.sort(
            key=lambda m: (ORDER.index(m.media_type), m.created_at or datetime.min)
        )

        if not media_list:
            raise ValueError("メディアが 1 件もありません")

        with tempfile.TemporaryDirectory() as tmpdir:
            # タイトルクリップを先頭に追加
            title_clip = os.path.join(tmpdir, "title.mp4")
            _make_title_clip(record.activity_name or "活動記録", title_clip)
            title_dur = _get_duration(title_clip)
            logger.warning(
                "タイトルクリップ生成: TITLE_DURATION=%s actual_dur=%.4f",
                TITLE_DURATION,
                title_dur,
            )
            clip_paths: List[str] = [title_clip]

            for i, media in enumerate(media_list):
                # ① media_type で拡張子を決定（GCSパスの拡張子に依存しない）
                if media.media_type == MediaTypeEnum.process:
                    ext = ".mp4"
                else:
                    ext = ".jpg"  # before / after は画像として扱う

                raw = os.path.join(tmpdir, f"raw_{i}{ext}")
                clip = os.path.join(tmpdir, f"clip_{i}.mp4")
                _download_from_gcs(media.gcs_path, raw)

                if media.media_type == MediaTypeEnum.process:
                    # ダウンロードした rawファイルの詳細情報をログ出力
                    raw_size = os.path.getsize(raw)
                    probe = subprocess.run(
                        [
                            "ffprobe",
                            "-v",
                            "error",
                            "-show_entries",
                            "format=duration,size,bit_rate"
                            ":stream=codec_type,codec_name,duration,nb_frames",
                            "-of",
                            "json",
                            raw,
                        ],
                        capture_output=True,
                        text=True,
                    )
                    logger.warning(
                        "DEBUG raw[%d]: gcs_path=%s file_size=%d\nffprobe=%s",
                        i,
                        media.gcs_path,
                        raw_size,
                        probe.stdout,
                    )

                if media.media_type == MediaTypeEnum.process:
                    max_dur = 10.0
                else:
                    max_dur = None

                # ② force_image を渡して画像/動画の判定をDBのmedia_typeに基づかせる
                force_image = media.media_type in (
                    MediaTypeEnum.before,
                    MediaTypeEnum.after,
                )
                _to_clip(raw, clip, max_duration=max_dur, force_image=force_image)
                actual_dur = _get_duration(clip)
                logger.warning(
                    "クリップ生成: media_type=%s max_dur=%s actual_dur=%.2f",
                    media.media_type,
                    max_dur,
                    actual_dur,
                )
                clip_paths.append(clip)

            # クリップ結合
            concat_path = os.path.join(tmpdir, "concat.mp4")
            _concat_clips(clip_paths, concat_path)
            concat_dur = _get_duration(concat_path)
            logger.warning(
                "concat完了: 合計秒数=%.2f クリップ数=%d", concat_dur, len(clip_paths)
            )

            # BGM 付与
            bgm_path = _get_bgm_path(record.bgm_type)
            if bgm_path:
                final_path = os.path.join(tmpdir, "final.mp4")
                _add_bgm(concat_path, bgm_path, final_path)
                logger.warning("BGM付与後: final秒数=%.2f", _get_duration(final_path))
            else:
                final_path = concat_path
                logger.warning("BGMなし: final秒数=%.2f", _get_duration(final_path))

            # GCS アップロード
            dest = f"short_videos/{record_id}/{uuid.uuid4()}.mp4"
            gcs_path = _upload_to_gcs(final_path, dest)

        short_video.gcs_path = gcs_path
        short_video.status = VideoStatusEnum.done
        short_video.updated_at = datetime.now()
        db.commit()
        logger.info("ショート動画生成完了: record_id=%s gcs=%s", record_id, gcs_path)

    except Exception as e:
        logger.exception("ショート動画生成失敗: record_id=%s", record_id)
        short_video.status = VideoStatusEnum.failed
        short_video.error_message = str(e)
        short_video.updated_at = datetime.now()
        db.commit()
        raise
