// =====================
// sample-data.ts
// frontend/lib/sample-data.ts
// schemas.py v2 に合わせて更新
// =====================

import type { User, Skill, Tag, RecordSummary, RecordDetail } from "./types";

// --- デモユーザー（姫野さゆり）---
export const DEMO_USER: User = {
  user_id: "11111111-1111-1111-1111-111111111111",
  display_name: "姫野さゆり",
  school_grade: 5,
  class_name: "2",
};

// --- わざ一覧 ---
export const SKILLS: Skill[] = [
  { skill_id: 1, skill_name: "たたく・こねる", display_order: 1 },
  { skill_id: 2, skill_name: "熱する・冷やす", display_order: 2 },
  { skill_id: 3, skill_name: "切る", display_order: 3 },
  { skill_id: 4, skill_name: "けずる・みがく", display_order: 4 },
  { skill_id: 5, skill_name: "つなげる・組み立て", display_order: 5 },
  { skill_id: 6, skill_name: "えがく・ぬる", display_order: 6 },
];

// --- タグ一覧 ---
export const TAGS: Tag[] = [
  { tag_id: 1, tag_name: "#たくみの技", display_order: 1 },
  { tag_id: 2, tag_name: "#工夫した", display_order: 2 },
  { tag_id: 3, tag_name: "#苦労した", display_order: 3 },
  { tag_id: 4, tag_name: "#失敗から学んだ", display_order: 4 },
  { tag_id: 5, tag_name: "#チームワーク", display_order: 5 },
  { tag_id: 6, tag_name: "#最後までやりぬいた", display_order: 6 },
  { tag_id: 7, tag_name: "#こだわり派", display_order: 7 },
  { tag_id: 8, tag_name: "#ていねい", display_order: 8 },
  { tag_id: 9, tag_name: "#新発見", display_order: 9 },
  { tag_id: 10, tag_name: "#お気に入り", display_order: 10 },
];

// --- 記録一覧（GET /records レスポンス相当）---
export const SAMPLE_RECORDS: RecordSummary[] = [
  {
    record_id: "22222222-2222-2222-2222-222222222222",
    activity_name: "和釘づくり",
    activity_date: "2025-06-10",
    after_image_url: null,
  },
  {
    record_id: "33333333-3333-3333-3333-333333333333",
    activity_name: "包丁づくり",
    activity_date: "2025-07-15",
    after_image_url: null,
  },
];

// --- 動画サマリー用（story-video-detail で使用）---
export const SAMPLE_EXPERIENCES_FOR_VIDEO: {
  activityLocation?: string;
  skills: string[];
  tags: string[];
}[] = [
  {
    activityLocation: "学校",
    skills: ["たたく・こねる", "熱する・冷やす"],
    tags: ["#工夫した", "#こだわり派"],
  },
  {
    activityLocation: "地域",
    skills: ["切る", "けずる・みがく"],
    tags: ["#たくみの技", "#ていねい"],
  },
];

// --- 記録詳細（GET /records/{record_id} レスポンス相当）---
export const SAMPLE_RECORD_DETAIL: RecordDetail = {
  record_id: "22222222-2222-2222-2222-222222222222",
  activity_name: "和釘づくり",
  activity_date: "2025-06-10",
  location: "school",
  reflection:
    "釘の先をきれいにとがらせるために、何度もたたく角度を調整した。形になったときはうれしかった。家の柱に飾りたいな。",
  skills: ["たたく・こねる", "熱する・冷やす"],
  tags: ["#工夫した", "#こだわり派"],
  short_video_url: null,
  short_video_status: null,
};
