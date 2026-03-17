// =====================
// types.ts
// frontend/lib/types.ts
// =====================

// --- ユーザー ---
export type User = {
  user_id: string;
  display_name: string;
  school_grade: number;
  class_name: string;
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
  activity_date: string; // "YYYY-MM-DD"
};

// --- 記録詳細（GET /records/{record_id} レスポンス）---
export type RecordDetail = {
  record_id: string;
  activity_name: string;
  reflection: string | null;
  skills: string[]; // skill_name の配列
  tags: string[]; // tag_name の配列
};

// --- 記録作成リクエスト（POST /records）---
export type CreateRecordRequest = {
  user_id: string;
  fiscal_year: number;
  activity_date: string; // "YYYY-MM-DD"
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
};

// --- ショート動画 ---
export type ShortVideo = {
  status: VideoStatus;
  video_url?: string;
};

// --- ものがたり動画 ---
export type LongVideo = {
  status: VideoStatus;
  video_url?: string;
};
