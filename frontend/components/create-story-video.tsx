"use client";

import { useState, useEffect, useRef } from "react";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import { DEMO_USER } from "@/lib/sample-data";
import { getFiscalYears } from "@/lib/api";
import type { LongVideo } from "@/lib/types";

interface CreateStoryVideoProps {
  onBack: () => void;
  onComplete: (video: LongVideo) => void;
}

export function CreateStoryVideo({ onBack, onComplete }: CreateStoryVideoProps) {
  const [fiscalYears, setFiscalYears] = useState<number[]>([]);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (progressRef.current) {
      clearInterval(progressRef.current);
      progressRef.current = null;
    }
  };

  const handleCreate = async () => {
    if (selectedYear === null) return;
    const fiscalYear = selectedYear;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

    setIsGenerating(true);
    setProgress(10);

    try {
      const res = await fetch(`${apiUrl}/users/${DEMO_USER.user_id}/long-videos/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fiscal_year: fiscalYear }),
      });
      if (!res.ok) throw new Error("動画生成のリクエストに失敗しました");

      setProgress(20);

      // プログレスバーをゆっくり進める（20% → 90%）
      progressRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev;
          return prev + Math.random() * 2;
        });
      }, 1500);

      // 動画完成をポーリング（3秒ごと）
      pollingRef.current = setInterval(async () => {
        try {
          const pollRes = await fetch(
            `${apiUrl}/users/${DEMO_USER.user_id}/long-videos?fiscal_year=${fiscalYear}`
          );
          if (!pollRes.ok) return;
          const video: LongVideo = await pollRes.json();
          if (video.status === "done") {
            stopPolling();
            setProgress(100);
            setTimeout(() => {
              setIsGenerating(false);
              onComplete(video);
            }, 500);
          } else if (video.status === "failed") {
            stopPolling();
            setIsGenerating(false);
            setProgress(0);
            alert("動画生成に失敗しました。もう一度お試しください。");
          }
        } catch {
          // ポーリングエラーは無視して継続
        }
      }, 3000);
    } catch (e) {
      stopPolling();
      setIsGenerating(false);
      setProgress(0);
      alert(e instanceof Error ? e.message : "動画生成のリクエストに失敗しました");
    }
  };

  useEffect(() => {
    getFiscalYears(DEMO_USER.user_id).then((years) => {
      setFiscalYears(years);
      if (years.length > 0) setSelectedYear(years[0]);
    });
  }, []);

  useEffect(() => {
    return () => stopPolling();
  }, []);

  useEffect(() => {
    if (!isGenerating) return;
    const audio = new Audio("/sorahibana.mp3");
    audio.loop = true;
    audio.volume = 0.15;
    audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isGenerating]);

  if (isGenerating) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black">
        <div className="relative z-10 flex flex-col items-center gap-4 px-6 py-8 text-center">
          <Image
            src="/v4.gif"
            alt="しばちゃんがたくみのわざを使って動画を編集しています"
            width={192}
            height={192}
            unoptimized
            className="h-48 w-auto object-contain"
          />
          <h3 className="text-xl font-bold text-yellow-400">
            {"しばちゃんがたくみのわざを使って動画を編集しています..."}
          </h3>
          <p className="text-sm text-white/80">{"1年分の体験まとめ動画を作成しています"}</p>
          <div className="w-64">
            <Progress value={Math.min(progress, 100)} className="h-3" />
            <p className="mt-2 text-center text-sm font-semibold text-yellow-400">
              {Math.min(Math.round(progress), 100)}%
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-tag-light min-h-screen px-2 py-4 pb-8">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-2 rounded-xl border-2 border-tag-light-foreground bg-card px-4 py-2 text-lg font-bold text-tag-light-foreground transition-colors hover:bg-tag-light/10"
      >
        <ArrowLeft className="h-5 w-5" />
        {"戻る"}
      </button>

      <div className="w-full max-w-4xl mx-auto">
        <div className="mb-5 mt-10">
          <h2 className="text-3xl font-bold text-foreground">{"新しいものがたり動画を作る"}</h2>
          <p className="mt-3 text-base text-muted-foreground">
            {"今年度の成長をダイジェストで見てみよう！"}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          {/* 年度選択 */}
          <div>
            <label htmlFor="year-select" className="mb-2 block text-xl font-bold text-foreground">
              {"年度を選択"}
            </label>
            <div className="relative">
              <select
                id="year-select"
                value={selectedYear ?? ""}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="min-h-14 w-full appearance-none rounded-xl border-2 border-input bg-card px-4 py-3 text-lg font-medium text-foreground transition-colors focus:border-tag-light-foreground focus:outline-none"
              >
                {fiscalYears.map((year) => (
                  <option key={year} value={year}>
                    {year}年度
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* 作成ボタン */}
          <button
            onClick={handleCreate}
            className="mt-2 flex min-h-16 w-full items-center justify-center gap-3 rounded-2xl bg-tag py-4 text-2xl font-bold text-tag-foreground shadow-lg shadow-tag/20 transition-all hover:bg-tag/90 hover:shadow-xl hover:shadow-tag/30 active:scale-[0.98]"
          >
            {"ものがたり動画を作る"}
          </button>
        </div>
      </div>
    </div>
  );
}
