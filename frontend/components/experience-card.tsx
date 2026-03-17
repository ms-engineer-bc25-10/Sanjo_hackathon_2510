"use client";

import Image from "next/image";
import type { Experience } from "@/lib/types";
import { skillItems } from "@/lib/types";
import { Hammer, Flame, Scissors, Sparkles, Puzzle, Paintbrush } from "lucide-react";

interface ExperienceCardProps {
  experience: Experience;
  onClick: (id: string) => void;
  priority?: boolean;
}

const skillIcons: Record<string, React.ElementType> = {
  Hammer,
  Flame,
  Scissors,
  Sparkles,
  Puzzle,
  Paintbrush,
};

export function ExperienceCard({ experience, onClick, priority = false }: ExperienceCardProps) {
  return (
    <button
      onClick={() => onClick(experience.id)}
      className="group flex flex-col overflow-hidden rounded-2xl border-2 border-border bg-card shadow-sm transition-all hover:border-primary/30 hover:shadow-lg hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={experience.image}
          alt={experience.title}
          fill
          priority={priority}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-2 p-4">
        <time className="text-xs font-medium text-primary/70">
          {new Date(experience.date).toLocaleDateString("ja-JP", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </time>
        <h3 className="text-sm font-bold text-card-foreground">{experience.title}</h3>
        <div className="flex flex-wrap gap-1.5">
          {experience.skills.slice(0, 3).map((skillLabel) => {
            const skillDef = skillItems.find((s) => s.label === skillLabel);
            const Icon = skillDef ? skillIcons[skillDef.icon] : Sparkles;
            return (
              <span
                key={skillLabel}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold"
                style={
                  skillDef
                    ? {
                        backgroundColor: `color-mix(in srgb, var(--${skillDef.color}) 12%, transparent)`,
                        color: `var(--${skillDef.color})`,
                      }
                    : undefined
                }
              >
                <Icon className="h-3 w-3" />
                {skillLabel}
              </span>
            );
          })}
        </div>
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
