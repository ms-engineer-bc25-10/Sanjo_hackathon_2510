"use client";

import Image from "next/image";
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
import { SAMPLE_RECORDS, SAMPLE_EXPERIENCES_FOR_VIDEO } from "@/lib/sample-data";
import type { SummaryVideo } from "./summary-view";

interface StoryVideoDetailProps {
  video: SummaryVideo;
  onBack: () => void;
}

export function StoryVideoDetail({ video, onBack }: StoryVideoDetailProps) {
  const totalExperiences = SAMPLE_RECORDS.length;

  // 場所ごとの体験数（activityLocationがある場合）
  const locationCounts = SAMPLE_EXPERIENCES_FOR_VIDEO.reduce(
    (acc, exp) => {
      const loc = exp.activityLocation;
      if (loc) acc[loc] = (acc[loc] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const locationItems = [
    { label: "学校", icon: School, count: locationCounts["学校"] || 0 },
    { label: "地域", icon: MapPin, count: locationCounts["地域"] || 0 },
    { label: "家庭", icon: Home, count: locationCounts["家庭"] || 0 },
  ];

  const topSkills = Object.entries(
    SAMPLE_EXPERIENCES_FOR_VIDEO.flatMap((e) => e.skills).reduce(
      (acc, skill) => {
        acc[skill] = (acc[skill] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    )
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([skill]) => skill);

  const topTags = Object.entries(
    SAMPLE_EXPERIENCES_FOR_VIDEO.flatMap((e) => e.tags).reduce(
      (acc, tag) => {
        acc[tag] = (acc[tag] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    )
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([tag]) => tag);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = video.image;
    link.download = `ものがたり動画_${video.year}年度_${video.grade}年${video.className}組.mp4`;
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
          <span className="text-sm font-medium text-tag-light-foreground">{`${video.year}年度`}</span>
        </div>
        <div className="mb-1">
          <span className="text-sm font-medium text-muted-foreground">{video.school_name}</span>
        </div>
        <h2 className="mb-6 text-2xl font-bold text-foreground">
          {video.grade}年{video.className}組
        </h2>

        {/* 動画サムネイル */}
        <div className="mb-4 overflow-hidden rounded-2xl border-2 border-border shadow-sm">
          <div className="relative aspect-video w-full">
            {video.video_url ? (
              <video src={video.video_url} controls className="h-full w-full object-cover" />
            ) : (
              <Image
                src={video.image}
                alt={`${video.year}年度 ものがたり動画`}
                fill
                priority
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center bg-foreground/10">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-card/80 shadow-lg">
                <Play className="h-6 w-6 text-tag-light-foreground" />
              </div>
            </div>
          </div>
        </div>

        {/* mp4ダウンロードボタン */}
        <button
          onClick={handleDownload}
          className="mb-8 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-tag-light-foreground bg-card py-3 text-sm font-bold text-tag-light-foreground transition-all hover:bg-tag-light/10"
        >
          <Download className="h-4 w-4" />
          {"mp4をダウンロード"}
        </button>

        {/* サマリーカード */}
        <div className="grid grid-cols-3 gap-4">
          {/* 登録体験数＋場所ごとの回数 */}
          <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2 text-muted-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="h-4 w-4 text-tag-light-foreground" />
              </div>
              <span className="text-xs font-bold">{"登録体験数"}</span>
            </div>
            <p className="mb-4 text-4xl font-bold text-tag-light-foreground">{totalExperiences}</p>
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
              {topSkills.length > 0 ? (
                topSkills.map((skill) => (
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
              {topTags.length > 0 ? (
                topTags.map((tag) => (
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
