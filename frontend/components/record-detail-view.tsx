"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Sparkles,
  Hammer,
  Flame,
  Scissors,
  Puzzle,
  Paintbrush,
  Wrench,
  Tag,
  Target,
  Pencil,
  BookOpen,
  RefreshCw,
  RotateCcw,
  MapPin,
} from "lucide-react";
import type { RecordDetail } from "@/lib/types";

interface RecordDetailViewProps {
  record: RecordDetail;
  activityDate: string;
  onBack: () => void;
  onEdit: (recordId: string) => void;
}

const skillIcons: Record<string, React.ElementType> = {
  Hammer,
  Flame,
  Scissors,
  Sparkles,
  Puzzle,
  Paintbrush,
};

/** スキル名からアイコンを選択する簡易マッピング */
const skillNameToIcon: Record<string, string> = {
  "たたく・こねる": "Hammer",
  "熱する・冷やす": "Flame",
  切る: "Scissors",
  "けずる・みがく": "Sparkles",
  "つなげる・組み立て": "Puzzle",
  "描く・塗る": "Paintbrush",
};

const getFontSize = (text: string) => {
  if (text.length <= 10) return "text-6xl";
  if (text.length <= 20) return "text-5xl";
  return "text-4xl";
};

export function RecordDetailView({ record, activityDate, onBack, onEdit }: RecordDetailViewProps) {
  const [videoUrl, setVideoUrl] = useState<string | null | undefined>(record.short_video_url);
  const [videoStatus, setVideoStatus] = useState(record.short_video_status);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  const handleRegenerate = async (force = false) => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    setIsRegenerating(true);
    try {
      const url = `${apiUrl}/records/${record.record_id}/short-video/generate${force ? "?force=true" : ""}`;
      await fetch(url, { method: "POST" });
      setVideoStatus("processing");
      setVideoUrl(null);
    } catch {
      /* ignore */
    } finally {
      setIsRegenerating(false);
    }
  };

  // status が "processing" のとき、完了するまでポーリング
  useEffect(() => {
    if (videoStatus === "done" || videoStatus === "failed") return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`${apiUrl}/records/${record.record_id}`);
        if (!res.ok) return;
        const data: RecordDetail = await res.json();
        setVideoStatus(data.short_video_status);
        if (data.short_video_url) setVideoUrl(data.short_video_url);
        if (data.short_video_status === "done" || data.short_video_status === "failed") {
          clearInterval(timer);
        }
      } catch {
        /* ignore */
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [record.record_id, videoStatus]);

  return (
    <div className="flex flex-col gap-3 bg-background px-4 py-3 min-h-screen overflow-y-auto">
      {/* 戻るボタン & 編集ボタン */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl border-2 border-primary bg-card px-3 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
        >
          <ArrowLeft className="h-4 w-4" />
          {"戻る"}
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(record.record_id)}
            className="flex items-center gap-2 rounded-xl border-2 border-primary bg-card px-3 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
          >
            <Pencil className="h-4 w-4" />
            {"編集"}
          </button>
          <button
            onClick={() => handleRegenerate(videoStatus === "processing")}
            disabled={isRegenerating}
            className="flex items-center gap-2 rounded-xl border-2 border-primary bg-card px-3 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 ${isRegenerating ? "animate-spin" : ""}`} />
            {"動画を再生成"}
          </button>
          <button
            onClick={() => setIsPortrait((v) => !v)}
            className="flex items-center gap-2 rounded-xl border-2 border-primary bg-card px-3 py-1.5 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
          >
            <RotateCcw className="h-4 w-4" />
            {isPortrait ? "横向きに変える" : "縦向きに変える"}
          </button>
        </div>
      </div>

      {/* 日付 & タイトル & 活動場所 */}
      <div className="flex flex-col gap-2">
        <span className="text-4xl font-medium text-foreground">
          {new Date(activityDate).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>
        <h2 className="text-2xl font-bold text-foreground">{record.activity_name}</h2>
        {/* 活動場所 & 企業名 */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-4xl text-foreground">
            <MapPin className="h-8 w-8 shrink-0 text-orange-500" />
            <span className="font-medium">
              {{ school: "学校", local: "地域", home: "家庭" }[record.location]}
            </span>
          </div>
          {record.location === "local" && record.location_detail && (
            <span
              className={`font-bold text-foreground ${getFontSize(
                record.location_detail
              )} break-words leading-tight`}
            >
              {record.location_detail}
            </span>
          )}
        </div>
      </div>

      {/* ショート動画 */}
      <div className="flex flex-col gap-2">
        {videoUrl && videoStatus === "done" ? (
          <div
            className={`mx-auto rounded-2xl overflow-hidden border-2 border-border shadow-sm ${isPortrait ? "max-h-[65vh] w-auto" : "w-1/2"}`}
            style={{ aspectRatio: isPortrait ? "9/16" : "16/9" }}
          >
            <video src={videoUrl} controls className="w-full h-full object-cover" />
          </div>
        ) : (
          <div
            className={`relative mx-auto overflow-hidden rounded-2xl border-2 border-border shadow-sm ${isPortrait ? "max-h-[65vh] w-auto" : "w-1/2"}`}
            style={{ aspectRatio: isPortrait ? "9/16" : "16/9" }}
          >
            <div className="flex h-full w-full items-center justify-center bg-primary/5">
              {videoStatus === "processing" || !videoStatus ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                  <span className="text-xs font-semibold text-primary">{"動画を生成中..."}</span>
                </div>
              ) : (
                <BookOpen className="h-12 w-12 text-primary/30" aria-hidden />
              )}
            </div>
          </div>
        )}
      </div>

      {/* 使ったわざ & タグ（横並び） */}
      <div className="w-1/2 mx-auto grid grid-cols-2 gap-3">
        {/* 使ったわざ */}
        <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
              <Wrench className="h-6 w-6 text-primary" />
            </div>
            <span className="text-2xl font-bold">{"使ったわざ"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {record.skills.map((skillLabel) => {
              const iconName = skillNameToIcon[skillLabel] ?? "Sparkles";
              const Icon = skillIcons[iconName] ?? Sparkles;
              return (
                <span
                  key={skillLabel}
                  className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-2 py-1 text-2xl font-bold text-primary"
                >
                  <Icon className="h-3 w-3" />
                  {skillLabel}
                </span>
              );
            })}
          </div>
        </div>

        {/* タグ */}
        <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5 text-muted-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-4/10">
              <Tag className="h-6 w-6 text-chart-4" />
            </div>
            <span className="text-2xl font-bold">{"タグ"}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {record.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex w-fit rounded-full bg-accent/10 px-2.5 py-1 text-2xl font-bold text-accent"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 感想 */}
      {record.reflection && (
        <div className="w-1/2 mx-auto rounded-2xl border-2 border-border bg-card p-3 shadow-sm">
          <div className="mb-1.5 flex items-center gap-1.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
              <Target className="h-6 w-6 text-accent" />
            </div>
            <span className="text-2xl font-bold text-muted-foreground">{"感想"}</span>
          </div>
          <p className="text-2xl leading-relaxed text-card-foreground/80">{record.reflection}</p>
        </div>
      )}
    </div>
  );
}
