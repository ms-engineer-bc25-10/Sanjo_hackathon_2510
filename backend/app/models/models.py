## models.py　DBテーブル定義

import enum
import uuid

from sqlalchemy import TIMESTAMP, Column, Date, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.dialects.postgresql import UUID

from app.database import Base


class LocationEnum(str, enum.Enum):
    school = "school"
    local = "local"
    home = "home"


class BgmTypeEnum(str, enum.Enum):
    none = "none"
    bgm1 = "bgm1"
    bgm2 = "bgm2"
    bgm3 = "bgm3"
    bgm4 = "bgm4"


class MediaTypeEnum(str, enum.Enum):
    before = "before"
    process = "process"
    after = "after"


class VideoStatusEnum(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    done = "done"
    failed = "failed"


class User(Base):
    __tablename__ = "users"

    user_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    display_name = Column(String(50), nullable=False)
    school_grade = Column(Integer, nullable=True)
    class_name = Column(String(10), nullable=True)
    entrance_year = Column(Integer, nullable=True)
    created_at = Column(TIMESTAMP)


class Skill(Base):
    __tablename__ = "skills"

    skill_id = Column(Integer, primary_key=True)
    skill_name = Column(String(20), nullable=False)
    display_order = Column(Integer)


class Tag(Base):
    __tablename__ = "tags"

    tag_id = Column(Integer, primary_key=True)
    tag_name = Column(String(20), nullable=False)
    display_order = Column(Integer)


class RecordSkill(Base):
    __tablename__ = "record_skills"

    record_id = Column(
        UUID(as_uuid=True),
        ForeignKey("records.record_id", ondelete="CASCADE"),
        primary_key=True,
    )
    skill_id = Column(Integer, ForeignKey("skills.skill_id"), primary_key=True)


class RecordTag(Base):
    __tablename__ = "record_tags"

    record_id = Column(
        UUID(as_uuid=True),
        ForeignKey("records.record_id", ondelete="CASCADE"),
        primary_key=True,
    )
    tag_id = Column(Integer, ForeignKey("tags.tag_id"), primary_key=True)


class Record(Base):
    __tablename__ = "records"

    record_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.user_id", ondelete="CASCADE"),
        nullable=False,
    )
    fiscal_year = Column(Integer, nullable=False)
    activity_date = Column(Date, nullable=False)
    location = Column(Enum(LocationEnum), nullable=False)
    location_detail = Column(String(30), nullable=True)
    activity_name = Column(String(15), nullable=False)
    reflection = Column(String(200), nullable=True)
    bgm_type = Column(Enum(BgmTypeEnum), default=BgmTypeEnum.none)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)


class Media(Base):
    __tablename__ = "media"

    media_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    record_id = Column(
        UUID(as_uuid=True),
        ForeignKey("records.record_id", ondelete="CASCADE"),
        nullable=False,
    )
    media_type = Column(Enum(MediaTypeEnum), nullable=False)
    gcs_path = Column(Text, nullable=False)
    thumbnail_url = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP)


class ShortVideo(Base):
    __tablename__ = "short_videos"

    short_video_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    record_id = Column(
        UUID(as_uuid=True),
        ForeignKey("records.record_id", ondelete="CASCADE"),
        unique=True,
    )
    gcs_path = Column(Text, nullable=True)
    status = Column(Enum(VideoStatusEnum), default=VideoStatusEnum.pending)
    error_message = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)


class LongVideo(Base):
    __tablename__ = "long_videos"

    long_video_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(
        UUID(as_uuid=True),
        ForeignKey("users.user_id"),
        nullable=False,
    )
    fiscal_year = Column(Integer, nullable=False)
    gcs_path = Column(Text, nullable=True)
    thumbnail_url = Column(Text, nullable=True)
    status = Column(Enum(VideoStatusEnum), default=VideoStatusEnum.pending)
    error_message = Column(Text, nullable=True)
    created_at = Column(TIMESTAMP)
    updated_at = Column(TIMESTAMP)
