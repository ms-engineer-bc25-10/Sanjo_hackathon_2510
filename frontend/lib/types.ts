// =====================
// types.ts
// frontend/lib/types.ts
// schemas.py v2 に合わせて更新
// =====================

// --- ユーザー ---
export type User = {
  user_id: string;
  display_name: string;
  school_grade: number | null;
  class_name: string | null;
};

// --- 場所 ---
export type Location = "school" | "local" | "home";

// --- BGM ---
export type BgmType = "none" | "bgm1" | "bgm2" | "bgm3" | "bgm4";

// --- メディア種別 ---
export type MediaType = "before" | "process" | "after";

// --- 動画生成ステータス ---
export type VideoStatus = "pending" | "processing" | "done" | "failed";

// --- スキル（わざ）---
export type Skill = {
  skill_id: number;
  skill_name: string;
  display_order: number;
};

// --- タグ ---
export type Tag = {
  tag_id: number;
  tag_name: string;
  display_order: number;
};

// --- 記録一覧（GET /records レスポンス）---
export type RecordSummary = {
  record_id: string;
  activity_name: string;
  activity_date: string;
  after_image_url?: string | null;
};

// --- 記録詳細（GET /records/{record_id} レスポンス）---
export type RecordDetail = {
  record_id: string;
  activity_name: string;
  activity_date: string;
  location: Location;
  location_detail?: string | null; 
  reflection: string | null;
  skills: string[];
  tags: string[];
  short_video_url?: string | null;
  short_video_status?: VideoStatus | null;
};

// --- 記録作成リクエスト（POST /records）---
export type CreateRecordRequest = {
  user_id: string;
  activity_date: string;
  location: Location;
  activity_name: string;
  reflection?: string;
  bgm_type: BgmType;
  skill_ids: number[];
  tag_ids: number[];
};

// --- AIアドバイスリクエスト（POST /records/advice）---
export type AdviceRequest = {
  activity_name: string;
  reflection: string;
  skills: string[];
  tags: string[];
};

// --- AIアドバイスレスポンス ---
export type AdviceResponse = {
  advice: string;
};

// --- メディア ---
export type Media = {
  media_type: MediaType;
  gcs_path: string;
  thumbnail_url?: string | null;
};

// --- ショート動画 ---
export type ShortVideo = {
  status: VideoStatus;
  video_url?: string | null;
};

// --- 場所別カウント ---
export type LocationCount = {
  school: number;
  local: number;
  home: number;
  total: number;
};

// --- ものがたり動画 ---
export type LongVideo = {
  status: VideoStatus;
  video_url?: string | null;
  thumbnail_url?: string | null;
  fiscal_year?: number | null;
  location_counts?: LocationCount | null;
  top_skills?: string[] | null;
  top_tags?: string[] | null;
};

export type LongVideoListItem = {
  fiscal_year: number;
  thumbnail_url?: string | null;
  status: VideoStatus;
  total_experiences: number;
};
