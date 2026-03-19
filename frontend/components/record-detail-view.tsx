"use client";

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
  Play,
  Pencil,
  BookOpen,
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
  "削る・みがく": "Sparkles",
  "つなげる・組み立て": "Puzzle",
  "描く・塗る": "Paintbrush",
};

export function RecordDetailView({ record, activityDate, onBack, onEdit }: RecordDetailViewProps) {
  return (
    <div className="min-h-screen bg-background p-6 pb-12 lg:p-8">
      {/* 戻るボタン & 編集ボタン */}
      <div className="mb-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-primary bg-card px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
        >
          <ArrowLeft className="h-4 w-4" />
          {"戻る"}
        </button>
        <button
          onClick={() => onEdit(record.record_id)}
          className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-primary bg-card px-4 py-2 text-sm font-bold text-primary transition-colors hover:bg-primary/5"
        >
          <Pencil className="h-4 w-4" />
          {"編集"}
        </button>
      </div>

      <div className="mx-auto max-w-4xl">
        {/* 日付 */}
        <div className="mb-1">
          <span className="text-sm font-medium text-muted-foreground">
            {new Date(activityDate).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
        <h2 className="mb-6 text-2xl font-bold text-foreground">{record.activity_name}</h2>

        {/* ショート動画 or プレースホルダー */}
        <div className="mb-8 overflow-hidden rounded-2xl border-2 border-border shadow-sm">
          {record.short_video_url && record.short_video_status === "done" ? (
            <video
              src={record.short_video_url}
              controls
              className="aspect-video w-full bg-black"
            />
          ) : (
            <div className="relative flex aspect-video w-full items-center justify-center bg-primary/5">
              <BookOpen className="h-16 w-16 text-primary/30" aria-hidden />
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/5">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card/80 shadow-lg">
                  <Play className="h-6 w-6 text-primary" />
                </div>
              </div>
              {record.short_video_status === "processing" && (
                <div className="absolute bottom-3 left-0 right-0 text-center text-xs font-semibold text-primary">
                  {"動画を生成中..."}
                </div>
              )}
            </div>
          )}
        </div>

        {/* サマリーカード: 使ったわざ & タグ */}
        <div className="grid grid-cols-2 gap-4">
          {/* 使ったわざ */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <Wrench className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs font-bold">{"使ったわざ"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {record.skills.map((skillLabel) => {
                const iconName = skillNameToIcon[skillLabel] ?? "Sparkles";
                const Icon = skillIcons[iconName] ?? Sparkles;
                return (
                  <span
                    key={skillLabel}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 px-3 py-2 text-xs font-bold text-primary"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {skillLabel}
                  </span>
                );
              })}
            </div>
          </div>

          {/* タグ */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-4/10">
                <Tag className="h-4 w-4 text-chart-4" />
              </div>
              <span className="text-xs font-bold">{"タグ"}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {record.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 感想（reflection） */}
        {record.reflection && (
          <div className="mt-4 rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
                <Target className="h-4 w-4 text-accent" />
              </div>
              <span className="text-xs font-bold text-muted-foreground">{"感想"}</span>
            </div>
            <p className="text-sm leading-relaxed text-card-foreground/80">{record.reflection}</p>
          </div>
        )}
      </div>
    </div>
  );
}
