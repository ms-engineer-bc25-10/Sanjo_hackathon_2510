"use client";

import {
  ArrowLeft,
  Play,
  BarChart3,
  Wrench,
  Tag,
  Download,
  School,
  MapPin,
  Home,
} from "lucide-react";
import type { LongVideo } from "@/lib/types";

interface StoryVideoDetailProps {
  video: LongVideo;
  onBack: () => void;
}

export function StoryVideoDetail({ video, onBack }: StoryVideoDetailProps) {
  const locationItems = [
    { label: "学校", icon: School, count: video.location_counts?.school ?? 0 },
    { label: "地域", icon: MapPin, count: video.location_counts?.local ?? 0 },
    { label: "家庭", icon: Home, count: video.location_counts?.home ?? 0 },
  ];

  const handleDownload = () => {
    if (!video.video_url) return;
    const link = document.createElement("a");
    link.href = video.video_url;
    link.download = `ものがたり動画_${video.fiscal_year}年度.mp4`;
    link.click();
  };

  return (
    <div className="bg-tag-light min-h-screen p-6 pb-12 lg:p-8">
      <button
        onClick={onBack}
        className="mb-6 flex min-h-11 items-center gap-2 rounded-xl border-2 border-tag-light-foreground bg-card px-4 py-2 text-sm font-bold text-tag-light-foreground transition-colors hover:bg-tag-light/10"
      >
        <ArrowLeft className="h-4 w-4" />
        {"戻る"}
      </button>

      <div className="mx-auto max-w-4xl">
        <div className="mb-1">
          <span className="text-sm font-medium text-tag-light-foreground">
            {`${video.fiscal_year}年度`}
          </span>
        </div>

        {/* 動画プレイヤー */}
        <div className="mb-4 overflow-hidden rounded-2xl border-2 border-border shadow-sm">
          <div className="relative aspect-video w-full">
            {video.video_url ? (
              <video src={video.video_url} controls className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <p className="text-sm text-muted-foreground">{"動画を生成中..."}</p>
              </div>
            )}
            {video.video_url && (
              <div className="absolute inset-0 flex items-center justify-center bg-foreground/10">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card/80 shadow-lg">
                  <Play className="h-6 w-6 text-tag-light-foreground" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* mp4ダウンロードボタン */}
        <button
          onClick={handleDownload}
          disabled={!video.video_url}
          className="mb-8 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-tag-light-foreground bg-card py-3 text-sm font-bold text-tag-light-foreground transition-all hover:bg-tag-light/10 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {"mp4をダウンロード"}
        </button>

        {/* サマリーカード */}
        <div className="grid grid-cols-3 gap-4">
          {/* 登録体験数 */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-4 w-4 text-tag-light-foreground" />
              </div>
              <span className="text-xs font-bold">{"登録体験数"}</span>
            </div>
            <p className="mb-4 text-4xl font-bold text-tag-light-foreground">
              {video.location_counts?.total ?? 0}
            </p>
            <div className="flex flex-col gap-2">
              {locationItems.map(({ label, icon: Icon, count }) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Icon className="h-3 w-3" />
                    <span>{label}</span>
                  </div>
                  <span className="text-xs font-bold text-foreground">{count}回</span>
                </div>
              ))}
            </div>
          </div>

          {/* よく使ったわざ */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/10">
                <Wrench className="h-4 w-4 text-accent" />
              </div>
              <span className="text-xs font-bold">{"よく使ったわざ"}</span>
            </div>
            <div className="flex flex-col gap-2">
              {(video.top_skills ?? []).length > 0 ? (
                (video.top_skills ?? []).map((skill) => (
                  <span key={skill} className="text-sm font-bold text-foreground">
                    {skill}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">{"まだデータがありません"}</span>
              )}
            </div>
          </div>

          {/* よく出たタグ */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-chart-4/10">
                <Tag className="h-4 w-4 text-chart-4" />
              </div>
              <span className="text-xs font-bold">{"よく出たタグ"}</span>
            </div>
            <div className="flex flex-col gap-2">
              {(video.top_tags ?? []).length > 0 ? (
                (video.top_tags ?? []).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex w-fit rounded-full bg-accent/10 px-3 py-1 text-xs font-bold text-accent"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">{"まだデータがありません"}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
