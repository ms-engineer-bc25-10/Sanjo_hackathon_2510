"use client";

import { useState, useEffect, useCallback } from "react";
import { AppHeader } from "@/components/app-header";
import { HomeView } from "@/components/home-view";
import { RecordDetailView } from "@/components/record-detail-view";
import { RecordView } from "@/components/record-view";
import { SummaryView, summaryVideos } from "@/components/summary-view";
import { StoryVideoDetail } from "@/components/story-video-detail";
import { CreateStoryVideo } from "@/components/create-story-video";
import { HomeTabs } from "@/components/home-tabs";
import { DEMO_USER, SAMPLE_RECORD_DETAIL } from "@/lib/sample-data";
import type { RecordDetail, RecordSummary } from "@/lib/types";

type Page = "home" | "record";
type HomeTab = "experiences" | "summary";

export default function MonozukuriApp() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [activeTab, setActiveTab] = useState<HomeTab>("experiences");
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);
  const [selectedRecordDetail, setSelectedRecordDetail] = useState<RecordDetail | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isCreatingVideo, setIsCreatingVideo] = useState(false);
  const [records, setRecords] = useState<RecordSummary[]>([]);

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

  const selectedVideo = selectedVideoId
    ? summaryVideos.find((v) => v.id === selectedVideoId)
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
    setSelectedVideoId(null);
    setIsCreatingVideo(false);
  };

  const handleNavigate = (page: string) => {
    if (page === "summary") {
      setCurrentPage("home");
      setActiveTab("summary");
    } else {
      setCurrentPage(page as Page);
    }
    setSelectedExperienceId(null);
    setSelectedRecordDetail(null);
    setSelectedVideoId(null);
    setIsCreatingVideo(false);
  };

  const handleNewExperience = () => {
    setCurrentPage("record");
  };

  const handleSaveRecord = () => {
    setCurrentPage("home");
    setActiveTab("experiences");
    fetchRecords();
  };

  const renderContent = () => {
    // 動画作成画面
    if (isCreatingVideo) {
      return (
        <CreateStoryVideo
          onBack={handleBack}
          onComplete={(videoId) => {
            setIsCreatingVideo(false);
            setSelectedVideoId(videoId);
          }}
        />
      );
    }

    // 動画詳細が選ばれている場合
    if (selectedVideo) {
      return <StoryVideoDetail video={selectedVideo} onBack={handleBack} />;
    }

    // 体験詳細が選ばれている場合
    if (selectedRecord) {
      const recordDetail = selectedRecordDetail ?? (
        selectedRecord.record_id === SAMPLE_RECORD_DETAIL.record_id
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
      );
      return (
        <RecordDetailView
          record={recordDetail}
          activityDate={selectedRecord.activity_date}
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
              />
            ) : (
              <SummaryView
                onSelectVideo={(id) => setSelectedVideoId(id)}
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
