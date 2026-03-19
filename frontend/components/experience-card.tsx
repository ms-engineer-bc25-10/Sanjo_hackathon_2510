"use client";

import Image from "next/image";
import { BookOpen } from "lucide-react";
import type { RecordSummary } from "@/lib/types";

interface ExperienceCardProps {
  record: RecordSummary;
  onClick: (recordId: string) => void;
  priority?: boolean;
}

export function ExperienceCard({ record, onClick, priority = false }: ExperienceCardProps) {
  return (
    <button
      onClick={() => onClick(record.record_id)}
      className="group flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm transition-all hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-primary/5 transition-transform duration-300 group-hover:scale-[1.02]">
        {record.after_image_url ? (
          <Image
            src={record.after_image_url}
            alt={record.activity_name}
            fill
            className="object-cover"
            priority={priority}
          />
        ) : (
          <BookOpen className="h-12 w-12 text-primary/50" aria-hidden />
        )}
      </div>
      <div className="flex flex-col gap-2 p-4">
        <time className="text-xs font-medium text-primary/70">
          {new Date(record.activity_date).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </time>
        <h3 className="text-sm font-bold text-card-foreground">{record.activity_name}</h3>
      </div>
    </button>
  );
}

export function NewExperienceCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex min-h-[200px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 transition-all hover:border-primary/50 hover:bg-primary/10 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <span className="text-3xl font-light">+</span>
      </div>
      <span className="text-sm font-bold text-primary/70">{"新しい体験を記録"}</span>
    </button>
  );
}
