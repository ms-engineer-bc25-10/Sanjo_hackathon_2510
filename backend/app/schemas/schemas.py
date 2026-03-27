## schemas.py　APIのリクエスト・レスポンス定義

import enum
from datetime import date
from typing import Annotated, List, Optional
from uuid import UUID

from pydantic import BaseModel, Field


class LocationEnum(str, enum.Enum):
    school = "school"
    local = "local"
    home = "home"


class MediaTypeEnum(str, enum.Enum):
    before = "before"
    process = "process"
    after = "after"


class BgmTypeEnum(str, enum.Enum):
    none = "none"
    bgm1 = "bgm1"
    bgm2 = "bgm2"
    bgm3 = "bgm3"
    bgm4 = "bgm4"


class VideoStatusEnum(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    done = "done"
    failed = "failed"


# -------------------------
# Users
# -------------------------


class UserCreate(BaseModel):
    display_name: str
    school_grade: Optional[int] = None
    class_name: Optional[str] = None
    entrance_year: Optional[int] = None


class UserCreateResponse(BaseModel):
    user_id: UUID


class UserResponse(BaseModel):
    user_id: UUID
    display_name: str
    school_grade: Optional[int] = None
    class_name: Optional[str] = None
    entrance_year: Optional[int] = None

    class Config:
        from_attributes = True


# -------------------------
# AI Advice
# -------------------------


class AdviceRequest(BaseModel):
    activity_name: str
    reflection: str
    skills: Annotated[List[str], Field(min_length=1)]
    tags: List[str] = Field(default_factory=list)


class AdviceResponse(BaseModel):
    advice: str


# -------------------------
# Records
# -------------------------


class RecordCreate(BaseModel):
    user_id: UUID
    activity_date: date
    location: LocationEnum
    location_detail: Optional[str] = None
    activity_name: str
    reflection: Optional[str] = None
    bgm_type: BgmTypeEnum = BgmTypeEnum.none
    skill_ids: Annotated[List[int], Field(min_length=1)]
    tag_ids: List[int] = Field(default_factory=list)


class RecordCreateResponse(BaseModel):
    record_id: UUID


class RecordUpdate(BaseModel):
    reflection: Optional[str] = None


class RecordListItem(BaseModel):
    record_id: UUID
    activity_name: str
    activity_date: date
    after_image_url: Optional[str] = None

    class Config:
        from_attributes = True


class RecordDetail(BaseModel):
    record_id: UUID
    activity_name: str
    activity_date: date
    location: LocationEnum
    location_detail: Optional[str] = None
    reflection: Optional[str] = None
    skills: Annotated[List[str], Field(min_length=1)]
    tags: List[str] = Field(default_factory=list)
    short_video_url: Optional[str] = None
    short_video_status: Optional[VideoStatusEnum] = None

    class Config:
        from_attributes = True


# -------------------------
# Media
# -------------------------


class MediaUploadResponse(BaseModel):
    media_id: UUID


class MediaResponse(BaseModel):
    media_type: MediaTypeEnum
    gcs_path: str
    thumbnail_url: Optional[str] = None

    class Config:
        from_attributes = True


# -------------------------
# Short Video
# -------------------------


class ShortVideoGenerateResponse(BaseModel):
    status: VideoStatusEnum


class ShortVideoResponse(BaseModel):
    status: VideoStatusEnum
    video_url: Optional[str] = None

    class Config:
        from_attributes = True


# -------------------------
# Long Video
# -------------------------


class LongVideoGenerateRequest(BaseModel):
    fiscal_year: int


class LongVideoGenerateResponse(BaseModel):
    status: VideoStatusEnum


class LocationCount(BaseModel):
    school: int = 0
    local: int = 0
    home: int = 0
    total: int = 0


class LongVideoResponse(BaseModel):
    status: VideoStatusEnum
    video_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    fiscal_year: Optional[int] = None
    location_counts: Optional[LocationCount] = None
    top_skills: Optional[List[str]] = None
    top_tags: Optional[List[str]] = None

    class Config:
        from_attributes = True


class LongVideoListItem(BaseModel):
    fiscal_year: int
    thumbnail_url: Optional[str] = None
    status: VideoStatusEnum
    total_experiences: int = 0

    class Config:
        from_attributes = True
