"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { getLongVideo } from "@/lib/api";
import { DEMO_USER } from "@/lib/sample-data";
import type { LongVideo } from "@/lib/types";


interface SummaryViewProps {
  onSelectVideo: (video: LongVideo) => void;
  onCreateVideo: () => void;
}

export function SummaryView({ onSelectVideo, onCreateVideo }: SummaryViewProps) {
  const [longVideo, setLongVideo] = useState<LongVideo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchLongVideo = async () => {
      try {
        const data = await getLongVideo(DEMO_USER.user_id, 2025);
        setLongVideo(data);
      } catch {
        setLongVideo(null);
      } finally {
        setIsLoading(false);
      }
    };
    fetchLongVideo();
  }, []);

  return (
    <div className="bg-tag-light min-h-screen p-6 lg:p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">{"ものがたり動画"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{"体験のものがたり動画をふりかえろう"}</p>
      </div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
        <NewStoryVideoCard onClick={onCreateVideo} />
        {isLoading ? (
          <p className="text-sm text-muted-foreground">{"読み込み中..."}</p>
        ) : longVideo ? (
          <LongVideoCard video={longVideo} onSelect={onSelectVideo} />
        ) : null}
      </div>
    </div>
  );
}

function LongVideoCard({
  video,
  onSelect,
}: {
  video: LongVideo;
  onSelect: (video: LongVideo) => void;
}) {
  return (
    <button
      onClick={() => onSelect(video)}
      className="group flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm transition-all hover:border-tag-light-foreground hover:shadow-lg hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={video.thumbnail_url ?? "/v3.gif"}
          alt={`${video.fiscal_year}年度 ものがたり動画`}
          fill
          priority
          className="object-contain transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex items-center justify-center bg-white pt-0 pb-4 -mt-2">
        <span className="text-base font-bold" style={{ color: "#3d2000" }}>
          {"体験数："}
          {video.location_counts?.total ?? 0}
        </span>
      </div>
    </button>
  );
}

function NewStoryVideoCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-tag bg-tag-light transition-all hover:border-tag hover:bg-tag-light/80 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-tag-light/80 text-tag-light-foreground">
        <span className="text-3xl font-light">+</span>
      </div>
      <span className="text-sm font-bold text-tag-light-foreground">
        {"新しいものがたり動画を作成"}
      </span>
    </button>
  );
}
