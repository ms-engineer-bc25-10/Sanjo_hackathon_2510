"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app-header";
import { HomeView } from "@/components/home-view";
import { RecordDetailView } from "@/components/record-detail-view";
import { RecordView } from "@/components/record-view";
import { SummaryView, summaryVideos } from "@/components/summary-view";
import { StoryVideoDetail } from "@/components/story-video-detail";
import { CreateStoryVideo } from "@/components/create-story-video";
import { HomeTabs } from "@/components/home-tabs";
import { SAMPLE_RECORDS, SAMPLE_RECORD_DETAIL } from "@/lib/sample-data";

type Page = "home" | "record";
type HomeTab = "experiences" | "summary";

export default function MonozukuriApp() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [activeTab, setActiveTab] = useState<HomeTab>("experiences");
  const [selectedExperienceId, setSelectedExperienceId] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [isCreatingVideo, setIsCreatingVideo] = useState(false);

  const selectedRecord = selectedExperienceId
    ? SAMPLE_RECORDS.find((r) => r.record_id === selectedExperienceId)
    : null;

  const selectedVideo = selectedVideoId
    ? summaryVideos.find((v) => v.id === selectedVideoId)
    : null;

  const handleSelectExperience = (id: string) => {
    setSelectedExperienceId(id);
  };

  const handleBack = () => {
    setSelectedExperienceId(null);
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
    setSelectedVideoId(null);
    setIsCreatingVideo(false);
  };

  const handleNewExperience = () => {
    setCurrentPage("record");
  };

  const handleSaveRecord = () => {
    setCurrentPage("home");
    setActiveTab("experiences");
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
      const recordDetail =
        selectedRecord.record_id === SAMPLE_RECORD_DETAIL.record_id
          ? SAMPLE_RECORD_DETAIL
          : {
              record_id: selectedRecord.record_id,
              activity_name: selectedRecord.activity_name,
              activity_date: selectedRecord.activity_date,
              location: "school" as const,
              reflection: null as string | null,
              skills: [] as string[],
              tags: [] as string[],
            };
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
                experiences={SAMPLE_RECORDS}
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
