"use client";

import { ArrowLeft, BarChart3, Wrench, Tag, Download, School, MapPin, Home } from "lucide-react";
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
    <div className="flex flex-col bg-tag-light px-24 py-3 min-h-screen">
      {/* ヘッダー：戻る & ダウンロードボタン */}
      <div className="flex items-center justify-between mb-3 py-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 rounded-xl border-2 border-tag-light-foreground bg-card px-3 py-1.5 text-sm font-bold text-tag-light-foreground transition-colors hover:bg-tag-light/10"
        >
          <ArrowLeft className="h-4 w-4" />
          {"戻る"}
        </button>
        <button
          onClick={handleDownload}
          disabled={!video.video_url}
          className="flex items-center gap-2 rounded-xl border-2 border-tag-light-foreground bg-card px-3 py-1.5 text-sm font-bold text-tag-light-foreground transition-colors hover:bg-tag-light/10 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          {"動画をダウンロード"}
        </button>
      </div>

      {/* メインコンテンツ：左カラム動画 + 右カラムカード */}
      <div className="flex flex-col gap-3 flex-1">
        <div className="flex gap-0">
          {/* 左カラム：動画 */}
          <div className="w-3/5 flex flex-col items-start pt-1 gap-3 self-start">
            {/* 年度 */}
            <div className="flex items-baseline gap-10 w-full">
              <p className="text-5xl font-bold text-tag-light-foreground leading-tight">{`${video.fiscal_year}年度`}</p>
            </div>
            <div
              className="w-full rounded-2xl overflow-hidden border-2 border-border shadow-sm"
              style={{ aspectRatio: "16/9" }}
            >
              {video.video_url ? (
                <video src={video.video_url} controls className="w-full h-full object-cover" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted">
                  <p className="text-sm text-muted-foreground">{"動画を生成中..."}</p>
                </div>
              )}
            </div>
          </div>

          {/* 右カラム：サマリーカード */}
          <div className="w-2/5 flex flex-col gap-3 pt-24 items-center self-start">
            {/* 登録体験数 */}
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-4/5">
              <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                  <BarChart3 className="h-5 w-5 text-tag-light-foreground" />
                </div>
                <span className="text-2xl font-bold">{"登録体験数"}</span>
                <span className="text-4xl font-bold text-tag-light-foreground ml-12">
                  {video.location_counts?.total ?? 0}
                </span>
              </div>
              <div className="flex justify-around mt-6">
                {locationItems.map(({ label, icon: Icon, count }) => (
                  <div
                    key={label}
                    className="flex items-center gap-1 text-2xl text-muted-foreground"
                  >
                    <Icon className="h-5 w-5" />
                    <span>{label}</span>
                    <span className="font-bold text-foreground">{count}回</span>
                  </div>
                ))}
              </div>
            </div>

            {/* よく使ったわざ */}
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-4/5">
              <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
                  <Wrench className="h-5 w-5 text-primary" />
                </div>
                <span className="text-2xl font-bold">{"よく使ったわざ"}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(video.top_skills ?? []).length > 0 ? (
                  (video.top_skills ?? []).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-xl bg-primary/10 px-2.5 py-1.5 text-2xl font-bold text-primary"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xl text-muted-foreground">{"まだデータがありません"}</span>
                )}
              </div>
            </div>

            {/* よく出たタグ */}
            <div className="rounded-2xl border-2 border-border bg-card p-3 shadow-sm w-4/5">
              <div className="mb-1.5 flex items-center gap-1.5 text-muted-foreground">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-chart-4/10">
                  <Tag className="h-5 w-5 text-chart-4" />
                </div>
                <span className="text-2xl font-bold">{"よく出たタグ"}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(video.top_tags ?? []).length > 0 ? (
                  (video.top_tags ?? []).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex w-fit rounded-full bg-accent/10 px-3 py-1.5 text-2xl font-bold text-accent"
                    >
                      {tag}
                    </span>
                  ))
                ) : (
                  <span className="text-xl text-muted-foreground">{"まだデータがありません"}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
