// =====================
// api.ts
// frontend/lib/api.ts
// =====================

import type {
  User,
  CreateRecordRequest,
  AdviceRequest,
  AdviceResponse,
  RecordSummary,
  RecordDetail,
  Media,
  ShortVideo,
  LongVideo,
  LongVideoListItem,
} from "./types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

// --- ヘルパー ---
async function request<T = unknown>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status} ${path}`);
  return res.json() as Promise<T>;
}

// =====================
// 1. ユーザー管理
// =====================

// GET /users/{user_id}
export async function getUser(userId: string): Promise<User> {
  return request<User>(`/users/${userId}`);
}

// =====================
// 2. 体験記録
// =====================

// GET /users/{user_id}/fiscal-years
export async function getFiscalYears(userId: string): Promise<number[]> {
  return request<number[]>(`/users/${userId}/fiscal-years`);
}

// GET /records?user_id=xxx&fiscal_year=2025
export async function getRecords(userId: string, fiscalYear: number): Promise<RecordSummary[]> {
  return request<RecordSummary[]>(`/records?user_id=${userId}&fiscal_year=${fiscalYear}`);
}

// GET /records/{record_id}
export async function getRecordDetail(recordId: string): Promise<RecordDetail> {
  return request<RecordDetail>(`/records/${recordId}`);
}

// POST /records
export async function createRecord(body: CreateRecordRequest): Promise<{ record_id: string }> {
  return request<{ record_id: string }>("/records", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// PUT /records/{record_id}
export async function updateRecord(
  recordId: string,
  reflection: string
): Promise<{ status: string }> {
  return request<{ status: string }>(`/records/${recordId}`, {
    method: "PUT",
    body: JSON.stringify({ reflection }),
  });
}

// POST /records/advice
export async function getAdvice(body: AdviceRequest): Promise<AdviceResponse> {
  return request<AdviceResponse>("/records/advice", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

// =====================
// 3. メディア管理
// =====================

// POST /records/{record_id}/media（multipart/form-data）
export async function uploadMedia(
  recordId: string,
  mediaType: "before" | "process" | "after",
  file: File
): Promise<{ media_id: string }> {
  const form = new FormData();
  form.append("media_type", mediaType);
  form.append("file", file);
  const res = await fetch(`${BASE_URL}/records/${recordId}/media`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Upload error: ${res.status}`);
  return res.json();
}

// GET /records/{record_id}/media
export async function getMedia(recordId: string): Promise<Media[]> {
  return request<Media[]>(`/records/${recordId}/media`);
}

// =====================
// 4. 動画生成
// =====================

// POST /records/{record_id}/short-video/generate
export async function generateShortVideo(recordId: string): Promise<{ status: string }> {
  return request<{ status: string }>(`/records/${recordId}/short-video/generate`, {
    method: "POST",
  });
}

// GET /records/{record_id}/short-video
export async function getShortVideo(recordId: string): Promise<ShortVideo> {
  return request<ShortVideo>(`/records/${recordId}/short-video`);
}

// POST /users/{user_id}/long-videos/generate
export async function generateLongVideo(
  userId: string,
  fiscalYear: number
): Promise<{ status: string }> {
  return request<{ status: string }>(`/users/${userId}/long-videos/generate`, {
    method: "POST",
    body: JSON.stringify({ fiscal_year: fiscalYear }),
  });
}

// GET /users/{user_id}/long-videos/list
export async function getLongVideos(userId: string): Promise<LongVideoListItem[]> {
  return request<LongVideoListItem[]>(`/users/${userId}/long-videos/list`);
}

// GET /users/{user_id}/long-videos?fiscal_year=2025
export async function getLongVideo(userId: string, fiscalYear: number): Promise<LongVideo> {
  return request<LongVideo>(`/users/${userId}/long-videos?fiscal_year=${fiscalYear}`);
}
