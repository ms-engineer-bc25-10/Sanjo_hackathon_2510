"use client";

import { LayoutGrid, Film } from "lucide-react";
import { cn } from "@/lib/utils";

type HomeTab = "experiences" | "summary";

interface HomeTabsProps {
  activeTab: HomeTab;
  onTabChange: (tab: HomeTab) => void;
}

const tabs = [
  { id: "experiences" as const, label: "体験記録", icon: LayoutGrid },
  { id: "summary" as const, label: "ものがたり動画", icon: Film },
];

export function HomeTabs({ activeTab, onTabChange }: HomeTabsProps) {
  return (
    <div className="border-b border-border bg-card px-6 pt-4 lg:px-8">
      <div className="flex gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2 rounded-t-xl px-5 py-3 text-sm font-bold transition-colors",
                isActive
                  ? tab.id === "summary"
                    ? "border-b-2 border-tag-light-foreground bg-tag-light text-tag-light-foreground"
                    : "border-b-2 border-primary bg-background text-primary"
                  : tab.id === "summary"
                    ? "bg-tag-light text-muted-foreground hover:text-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
