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
  "えがく・ぬる": "Paintbrush",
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
    <div className="flex flex-col bg-background px-24 py-3 min-h-screen">
      {/* ヘッダー：戻る & 操作ボタン */}
      <div className="flex items-center justify-between mb-3 py-4">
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

      {/* メインコンテンツ：上段2カラム＋下段感想 */}
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex gap-0">
          {/* 左カラム：動画 */}
          <div className="w-3/5 flex flex-col items-start pt-1 gap-3 self-start">
            {/* 日付・活動名 */}
            <div className="flex items-baseline gap-10 w-full">
              <span className="text-3xl font-medium text-foreground shrink-0">
                {new Date(activityDate).toLocaleDateString("ja-JP", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
              <p className="text-5xl font-bold text-foreground leading-tight">
                {record.activity_name}
              </p>
            </div>
            {videoUrl && videoStatus === "done" ? (
              <div
                className={`w-full rounded-2xl overflow-hidden border-2 border-border shadow-sm ${isPortrait ? "max-h-[85vh] w-auto mx-auto" : ""}`}
                style={{ aspectRatio: isPortrait ? "9/16" : "16/9" }}
              >
                <video src={videoUrl} controls className="w-full h-full object-cover" />
              </div>
            ) : (
              <div
                className={`w-full relative overflow-hidden rounded-2xl border-2 border-border shadow-sm ${isPortrait ? "max-h-[85vh] w-auto mx-auto" : ""}`}
                style={{ aspectRatio: isPortrait ? "9/16" : "16/9" }}
              >
                <div className="flex h-full w-full items-center justify-center bg-primary/5">
                  {videoStatus === "processing" || !videoStatus ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                      <span className="text-xs font-semibold text-primary">
                        {"動画を生成中..."}
                      </span>
                    </div>
                  ) : (
                    <BookOpen className="h-12 w-12 text-primary/30" aria-hidden />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 右カラム：テキスト情報 */}
          <div className="w-2/5 flex flex-col gap-3 pt-16 items-center self-start">
            {/* 活動場所 */}
            <div className="flex flex-col gap-1 w-4/5">
              <div className="flex items-center gap-2 text-5xl text-foreground">
                <MapPin className="h-10 w-10 shrink-0 text-orange-500" />
                <span
                  className={`font-bold ${record.location === "local" ? "text-orange-500" : ""}`}
                >
                  {{ school: "学校", local: "地域", home: "家庭" }[record.location]}
                </span>
                {record.location === "local" && record.location_detail && (
                  <span
                    className="font-bold text-foreground leading-tight ml-6"
                    style={{
                      fontSize:
                        record.location_detail.length <= 10
                          ? "3rem"
                          : record.location_detail.length <= 16
                            ? "2.25rem"
                            : record.location_detail.length <= 22
                              ? "1.75rem"
                              : "1.25rem",
                    }}
                  >
                    {record.location_detail}
                  </span>
                )}
              </div>
            </div>

            {/* 使ったわざ */}
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-4/5">
              <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                  <Wrench className="h-5 w-5 text-primary" />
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
                      className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-2.5 py-1.5 text-2xl font-bold text-primary"
                    >
                      <Icon className="h-4 w-4" />
                      {skillLabel}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* タグ */}
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-4/5">
              <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-chart-4/10">
                  <Tag className="h-5 w-5 text-chart-4" />
                </div>
                <span className="text-2xl font-bold">{"タグ"}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {record.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex w-fit rounded-full bg-accent/10 px-3 py-1.5 text-2xl font-bold text-accent"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 下段：感想（センター） */}
        {record.reflection && (
          <div className="flex justify-center pb-6">
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-full">
              <div className="mb-1.5 flex items-center gap-1.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent/10">
                  <Target className="h-5 w-5 text-accent" />
                </div>
                <span className="text-2xl font-bold text-muted-foreground">{"感想"}</span>
              </div>
              <p className="text-2xl leading-relaxed text-card-foreground/80">
                {record.reflection}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
