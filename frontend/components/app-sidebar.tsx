"use client";

import { Home, PenSquare, Film, Hammer } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  currentPage: string;
  activeTab?: string;
  onNavigate: (page: string) => void;
}

const navItems = [
  { id: "home", label: "ホーム", icon: Home },
  { id: "record", label: "記録する", icon: PenSquare },
  { id: "summary", label: "ものがたり動画", icon: Film },
];

export function AppSidebar({ currentPage, activeTab, onNavigate }: AppSidebarProps) {
  return (
    <aside className="flex w-56 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sidebar-accent">
          <Hammer className="h-5 w-5 text-sidebar-accent-foreground" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-sidebar-primary">
            三条ものづくり
            <br />
            ノート
          </h1>
          {/* <p className="text-xs text-sidebar-foreground/60">{"ノート"}</p> */}
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === "summary"
              ? currentPage === "home" && activeTab === "summary"
              : item.id === "home"
                ? currentPage === "home" && activeTab !== "summary"
                : currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
