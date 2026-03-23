"use client";

import {
  ArrowLeft,
  BookOpen,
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
} from "lucide-react";
import type { RecordDetail } from "@/lib/types";
import { SKILLS } from "@/lib/sample-data";

/** SKILLS を detail 用の skillItems 形式に変換（icon, color を付与） */
const skillItems = SKILLS.map((skill, index) => {
  const icons = ["Hammer", "Flame", "Scissors", "Sparkles", "Puzzle", "Paintbrush"] as const;
  const colors = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-1"] as const;
  return {
    id: skill.skill_id,
    label: skill.skill_name,
    icon: icons[index % icons.length],
    color: colors[index % colors.length],
  };
});

interface RecordDetailProps {
  record: RecordDetail;
  onBack: () => void;
  onEdit: (id: string) => void;
}

const skillIcons: Record<string, React.ElementType> = {
  Hammer,
  Flame,
  Scissors,
  Sparkles,
  Puzzle,
  Paintbrush,
};

export function ExperienceDetail({ record, onBack, onEdit }: RecordDetailProps) {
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
            {new Date(record.activity_date).toLocaleDateString("ja-JP", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        </div>
        <h2 className="mb-6 text-2xl font-bold text-foreground">{record.activity_name}</h2>

        {/* 画像サムネイル + 再生ボタン */}
        <div className="mb-8 overflow-hidden rounded-2xl border-2 border-border shadow-sm">
          <div className="relative aspect-video w-full">
            <div className="absolute inset-0 flex items-center justify-center bg-secondary/40">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-card/80 shadow-sm">
                <BookOpen className="h-10 w-10 text-muted-foreground" />
              </div>
            </div>
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/5">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card/80 shadow-lg">
                <Play className="h-6 w-6 text-primary" />
              </div>
            </div>
          </div>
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
                const skillDef = skillItems.find((s) => s.label === skillLabel);
                const Icon = skillDef ? skillIcons[skillDef.icon] : Sparkles;
                return (
                  <span
                    key={skillLabel}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold"
                    style={
                      skillDef
                        ? {
                            backgroundColor: `color-mix(in srgb, var(--${skillDef.color}) 12%, transparent)`,
                            color: `var(--${skillDef.color})`,
                          }
                        : undefined
                    }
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

        {/* 感想 */}
        <div className="mt-4 rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
              <Target className="h-4 w-4 text-accent" />
            </div>
            <span className="text-xs font-bold text-muted-foreground">{"感想"}</span>
          </div>
          <p className="text-sm leading-relaxed text-card-foreground/80">
            {record.reflection ?? ""}
          </p>
        </div>

        {/* AIアドバイス（ダミー表示） */}
        <div className="mt-4 rounded-2xl border-2 border-yellow-300 bg-yellow-50 p-6 shadow-sm">
          <p className="text-sm font-bold text-yellow-800 mb-1">{"しばちゃんからのアドバイス"}</p>
          <p className="text-sm text-yellow-700">{"AIアドバイスはここに表示されます"}</p>
        </div>
      </div>
    </div>
  );
}
