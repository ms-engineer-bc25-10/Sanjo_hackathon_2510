"use client";

import Image from "next/image";

export interface SummaryVideo {
  id: string;
  year: number;
  school_name: string;
  grade: number;
  className: string;
  image: string;
  experienceCount: number;
  video_url?: string | null;
}

export const summaryVideos: SummaryVideo[] = [
  {
    id: "1",
    year: 2024,
    school_name: "三条市立井栗小学校",
    grade: 4,
    className: "1",
    image: "/images/wagugi.jpg",
    experienceCount: 5,
  },
  {
    id: "2",
    year: 2025,
    school_name: "三条市立井栗小学校",
    grade: 5,
    className: "3",
    image: "/images/houchou.jpg",
    experienceCount: 6,
  },
  {
    id: "3",
    year: 2026,
    school_name: "三条市立井栗小学校",
    grade: 6,
    className: "2",
    image: "/images/chuzo.jpg",
    experienceCount: 4,
  },
  {
    id: "4",
    year: 2027,
    school_name: "三条市立第四中学校",
    grade: 1,
    className: "1",
    image: "/images/isu.jpg",
    experienceCount: 3,
  },
];

interface SummaryViewProps {
  onSelectVideo: (id: string) => void;
  onCreateVideo: () => void;
}

export function SummaryView({ onSelectVideo, onCreateVideo }: SummaryViewProps) {
  return (
    <div className="bg-tag-light p-6 lg:p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-foreground">{"ものがたり動画"}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{"体験のものがたり動画をふりかえろう"}</p>
      </div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
        <NewStoryVideoCard onClick={onCreateVideo} />
        {summaryVideos.map((video, index) => (
          <SummaryVideoCard
            key={video.id}
            video={video}
            priority={index === 0}
            onSelect={onSelectVideo}
          />
        ))}
      </div>
    </div>
  );
}

function SummaryVideoCard({
  video,
  priority = false,
  onSelect,
}: {
  video: SummaryVideo;
  priority?: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      onClick={() => onSelect(video.id)}
      className="group flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm transition-all hover:border-tag-light-foreground hover:shadow-lg hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={video.image}
          alt={`${video.year}年度 ${video.school_name} ${video.grade}年${video.className}組 ものがたり動画`}
          fill
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-1 p-4">
        <span className="text-xs font-medium text-primary/70">{`${video.year}年度`}</span>
        <span className="text-sm font-bold text-card-foreground">{video.school_name}</span>
        <span className="text-sm font-bold text-card-foreground">
          {video.grade}年{video.className}組
        </span>
        <span className="mt-1 text-xs text-muted-foreground">
          {"体験数："}
          <span className="font-bold text-foreground">{video.experienceCount}</span>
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
