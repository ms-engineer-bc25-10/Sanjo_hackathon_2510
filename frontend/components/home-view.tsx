"use client";

import { useMemo } from "react";
import { BookOpen } from "lucide-react";
import type { RecordSummary } from "@/lib/types";
import { ExperienceCard, NewExperienceCard } from "./experience-card";

interface HomeViewProps {
  experiences: RecordSummary[];
  onSelectExperience: (recordId: string) => void;
  onNewExperience: () => void;
  selectedYear: number | null;
  onYearChange: (year: number) => void;
}

/** activity_date（YYYY-MM-DD）から年度を取得 */
function getFiscalYearFromActivityDate(activityDate: string): number {
  const date = new Date(activityDate);
  const month = date.getMonth() + 1; // 1〜12
  const year = date.getFullYear();
  return month >= 4 ? year : year - 1;
}

export function HomeView({
  experiences,
  onSelectExperience,
  onNewExperience,
  selectedYear,
  onYearChange,
}: HomeViewProps) {
  const yearOptions = useMemo(() => {
    const years = Array.from(
      new Set(experiences.map((r) => getFiscalYearFromActivityDate(r.activity_date)))
    ).sort((a, b) => b - a);
    return years;
  }, [experiences]);

  const latestYear = yearOptions[0] ?? new Date().getFullYear();
  const effectiveYear = selectedYear ?? latestYear;

  const filteredRecords = experiences
    .filter((record) => getFiscalYearFromActivityDate(record.activity_date) === effectiveYear)
    .sort((a, b) => new Date(b.activity_date).getTime() - new Date(a.activity_date).getTime());

  return (
    <div className="p-6 lg:p-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{"体験一覧"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {"これまでのものづくり体験をふりかえろう"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4 text-primary" />
            <span>
              {"体験数："}
              <span className="font-bold text-foreground">{filteredRecords.length}</span>
            </span>
          </div>
          {yearOptions.map((year) => (
            <button
              key={year}
              onClick={() => onYearChange(year)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                effectiveYear === year
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {`${year}年度`}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-3">
        {effectiveYear === latestYear && <NewExperienceCard onClick={onNewExperience} />}
        {filteredRecords.map((record, index) => (
          <ExperienceCard
            key={record.record_id}
            record={record}
            onClick={onSelectExperience}
            priority={index === 0}
          />
        ))}
      </div>
    </div>
  );
}
