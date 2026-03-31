"use client";

import { useState, useEffect, useCallback } from "react";
import { AppHeader } from "@/components/app-header";
import { HomeView } from "@/components/home-view";
import { RecordDetailView } from "@/components/record-detail-view";
import { RecordView } from "@/components/record-view";
import { SummaryView } from "@/components/summary-view";
import { StoryVideoDetail } from "@/components/story-video-detail";
import { CreateStoryVideo } from "@/components/create-story-video";
import { HomeTabs } from "@/components/home-tabs";
import { DEMO_USER, SAMPLE_RECORD_DETAIL } from "@/lib/sample-data";
import { getLongVideo } from "@/lib/api";
import type { RecordDetail, RecordSummary, LongVideo } from "@/lib/types";

type Page = "home" | "record";
type HomeTab = "experiences" | "summary";

export default function MonozukuriApp() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [activeTab, setActiveTab] = useState<HomeTab>("experiences");
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);
  const [selectedRecordDetail, setSelectedRecordDetail] = useState<RecordDetail | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<LongVideo | null>(null);
  const [isCreatingVideo, setIsCreatingVideo] = useState(false);
  const [records, setRecords] = useState<RecordSummary[]>([]);
  const [homeSelectedYear, setHomeSelectedYear] = useState<number | null>(null);

  const fetchRecords = useCallback(async () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    try {
      const res = await fetch(`${apiUrl}/records?user_id=${DEMO_USER.user_id}`);
      if (res.ok) {
        const data = await res.json();
        setRecords(data);
      }
    } catch {
      // ネットワークエラーは無視（オフライン時など）
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const selectedRecord = selectedExperienceId
    ? records.find((r) => r.record_id === selectedExperienceId)
    : null;

  const handleSelectExperience = useCallback(async (id: string) => {
    setSelectedExperienceId(id);
    setSelectedRecordDetail(null);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    try {
      const res = await fetch(`${apiUrl}/records/${id}`);
      if (res.ok) {
        const data: RecordDetail = await res.json();
        setSelectedRecordDetail(data);
      }
    } catch {
      // 取得失敗時はフォールバック表示
    }
  }, []);

  const handleBack = () => {
    setSelectedExperienceId(null);
    setSelectedRecordDetail(null);
    setSelectedVideo(null);
    setIsCreatingVideo(false);
  };

  const handleNavigate = (page: string) => {
    if (page === "summary") {
      setCurrentPage("home");
      setActiveTab("summary");
    } else {
      setCurrentPage(page as Page);
      if (page === "home") {
        setActiveTab("experiences");
      }
    }
    setSelectedExperienceId(null);
    setSelectedRecordDetail(null);
    setSelectedVideo(null);
    setIsCreatingVideo(false);
  };

  const handleNewExperience = () => {
    setCurrentPage("record");
  };

  const handleSaveRecord = (recordId: string) => {
    setCurrentPage("home");
    handleSelectExperience(recordId);
    fetchRecords();
  };

  const renderContent = () => {
    // 動画作成画面
    if (isCreatingVideo) {
      return (
        <CreateStoryVideo
          onBack={handleBack}
          onComplete={(video) => {
            setIsCreatingVideo(false);
            setSelectedVideo(video);
          }}
        />
      );
    }

    // 動画詳細が選ばれている場合
    if (selectedVideo) {
      return <StoryVideoDetail video={selectedVideo} onBack={handleBack} />;
    }

    // 体験詳細が選ばれている場合
    if (selectedExperienceId) {
      const recordDetail =
        selectedRecordDetail ??
        (selectedRecord
          ? selectedRecord.record_id === SAMPLE_RECORD_DETAIL.record_id
            ? SAMPLE_RECORD_DETAIL
            : {
                record_id: selectedRecord.record_id,
                activity_name: selectedRecord.activity_name,
                activity_date: selectedRecord.activity_date,
                location: "school" as const,
                reflection: null,
                skills: [],
                tags: [],
              }
          : null);
      if (!recordDetail) {
        return (
          <div className="flex flex-1 items-center justify-center p-12 text-muted-foreground text-sm">
            {"読み込み中..."}
          </div>
        );
      }
      return (
        <RecordDetailView
          record={recordDetail}
          activityDate={selectedRecord?.activity_date ?? recordDetail.activity_date}
          onBack={handleBack}
          onEdit={(recordId) => {
            console.log("Edit:", recordId);
          }}
        />
      );
    }

    switch (currentPage) {
      case "home":
        return (
          <div>
            <HomeTabs activeTab={activeTab} onTabChange={setActiveTab} />
            {activeTab === "experiences" ? (
              <HomeView
                experiences={records}
                onSelectExperience={handleSelectExperience}
                onNewExperience={handleNewExperience}
                selectedYear={homeSelectedYear}
                onYearChange={setHomeSelectedYear}
              />
            ) : (
              <SummaryView
                onSelectVideo={async (fiscalYear) => {
                  try {
                    const video = await getLongVideo(DEMO_USER.user_id, fiscalYear);
                    setSelectedVideo(video);
                  } catch {
                    // 取得失敗時は何もしない
                  }
                }}
                onCreateVideo={() => setIsCreatingVideo(true)}
              />
            )}
          </div>
        );
      case "record":
        return <RecordView onBack={() => setCurrentPage("home")} onSave={handleSaveRecord} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen flex-col bg-background">
      <AppHeader onNavigate={handleNavigate} />
      <main className="flex-1 overflow-y-auto">{renderContent()}</main>
    </div>
  );
}
