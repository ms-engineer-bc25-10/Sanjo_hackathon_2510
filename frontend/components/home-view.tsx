"use client";

import { useState } from "react";
import { BookOpen } from "lucide-react";
import type { Experience } from "@/lib/types";
import { ExperienceCard, NewExperienceCard } from "./experience-card";

interface HomeViewProps {
  experiences: Experience[];
  onSelectExperience: (id: string) => void;
  onNewExperience: () => void;
}

const yearOptions = [2025, 2024, 2023];

export function HomeView({ experiences, onSelectExperience, onNewExperience }: HomeViewProps) {
  const [selectedYear, setSelectedYear] = useState<number>(2025);

  const filteredExperiences = experiences
    .filter((exp) => exp.year === selectedYear)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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
              <span className="font-bold text-foreground">{filteredExperiences.length}</span>
            </span>
          </div>
          {yearOptions.map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                selectedYear === year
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
        {selectedYear === 2025 && <NewExperienceCard onClick={onNewExperience} />}
        {filteredExperiences.map((exp, index) => (
          <ExperienceCard
            key={exp.id}
            experience={exp}
            onClick={onSelectExperience}
            priority={index === 0}
          />
        ))}
      </div>
    </div>
  );
}
