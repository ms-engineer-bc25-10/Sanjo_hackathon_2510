"use client"

import { useState, useRef, useEffect } from "react"
import { Hammer, Menu, User, Settings, HelpCircle, LogOut, X } from "lucide-react"

interface AppHeaderProps {
  onNavigate: (page: string) => void
}

export function AppHeader({ onNavigate }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside)
    }
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [menuOpen])

  const menuItems = [
    { icon: User, label: "プロフィール" },
    { icon: Settings, label: "設定" },
    { icon: HelpCircle, label: "ヘルプ" },
    { icon: LogOut, label: "ログアウト" },
  ]

  return (
    <header className="relative flex min-h-16 items-center justify-between bg-sidebar px-6 lg:px-8">
      {/* ロゴ = ホームボタン */}
      <button
        onClick={() => {
          onNavigate("home")
          setMenuOpen(false)
        }}
        className="flex items-center gap-3 rounded-lg transition-opacity hover:opacity-80"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sidebar-accent">
          <Hammer className="h-4 w-4 text-sidebar-accent-foreground" />
        </div>
        <h1 className="text-sm font-bold text-sidebar-primary">
          {"三条ものづくりノート"}
        </h1>
      </button>

      {/* ハンバーガーメニュー */}
      <div ref={menuRef}>
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        {menuOpen && (
          <div className="absolute right-6 top-14 z-50 w-48 overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            <nav aria-label="メインメニュー">
              <ul className="flex flex-col py-1">
                {menuItems.map((item) => (
                  <li key={item.label}>
                    <button
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm text-card-foreground transition-colors hover:bg-muted"
                    >
                      <item.icon className="h-4 w-4 text-muted-foreground" />
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}
