"use client";

import { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Upload,
  Loader2,
  Hammer,
  Flame,
  Scissors,
  Sparkles,
  Puzzle,
  Paintbrush,
  Check,
  Video,
  School,
  MapPin,
  Home,
  Music,
} from "lucide-react";
import { DEMO_USER, SKILLS, TAGS } from "@/lib/sample-data";
import { Progress } from "@/components/ui/progress";

/** SKILLS を record-view 用の skillItems 形式に変換（icon, color を付与） */
const skillItems = SKILLS.map((skill, index) => {
  const icons = ["Hammer", "Flame", "Scissors", "Sparkles", "Puzzle", "Paintbrush"] as const;
  const colors = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-1"] as const;
  return {
    id: skill.skill_id,
    label: skill.skill_name,
    icon: icons[index % icons.length],
    color: colors[index % colors.length],
  };
});

/** TAGS から tag_name の配列を取得 */
const tagOptions = TAGS.map((t) => t.tag_name);

interface RecordViewProps {
  onBack: () => void;
  onSave: (recordId: string) => void;
}

const skillIcons: Record<string, React.ElementType> = {
  Hammer,
  Flame,
  Scissors,
  Sparkles,
  Puzzle,
  Paintbrush,
};

type UploadSlot = "before" | "process" | "after";
type ActivityLocation = "学校" | "地域" | "家庭" | null;
type BgmOption = "なし" | "元気・わくわく" | "集中・もくもく" | "伝統的・日本" | "達成感・できた！";

const locationEmojis: Record<string, string> = {
  学校: "🏫",
  地域: "🤝",
  家庭: "🌱",
};

const slotLabels: Record<UploadSlot, string> = {
  before: "作る前の写真（あれば）",
  process: "作っている動画（あれば）",
  after: "完成した写真（必ず）",
};

const bgmOptions: BgmOption[] = [
  "なし",
  "元気・わくわく",
  "集中・もくもく",
  "伝統的・日本",
  "達成感・できた！",
];

export function RecordView({ onBack, onSave }: RecordViewProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [impression, setImpression] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [previewImages, setPreviewImages] = useState<Record<UploadSlot, string | null>>({
    before: null,
    process: null,
    after: null,
  });
  const [previewTypes, setPreviewTypes] = useState<Record<UploadSlot, "image" | "video" | null>>({
    before: null,
    process: null,
    after: null,
  });
  const [selectedFiles, setSelectedFiles] = useState<Record<UploadSlot, File | null>>({
    before: null,
    process: null,
    after: null,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveProgress, setSaveProgress] = useState(0);
  const [activityLocation, setActivityLocation] = useState<ActivityLocation>(null);
  const [locationDetail, setLocationDetail] = useState("");
  const [aiFeedback, setAiFeedback] = useState("");
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);
  const [selectedBgm, setSelectedBgm] = useState<BgmOption>("なし");

  const fileInputRefs = {
    before: useRef<HTMLInputElement>(null),
    process: useRef<HTMLInputElement>(null),
    after: useRef<HTMLInputElement>(null),
  };

  const toggleSkill = (label: string) => {
    setSelectedSkills((prev) =>
      prev.includes(label) ? prev.filter((s) => s !== label) : [...prev, label]
    );
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleFileChange = (slot: UploadSlot) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFiles((prev) => ({ ...prev, [slot]: file }));
      const isVideo = file.type.startsWith("video/");
      setPreviewTypes((prev) => ({ ...prev, [slot]: isVideo ? "video" : "image" }));
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImages((prev) => ({ ...prev, [slot]: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAdvice = async () => {
    if (selectedSkills.length === 0) {
      setAiFeedback("わざを1つ以上選んでからアドバイスをもらおう!");
      return;
    }
    setIsLoadingFeedback(true);
    const apiBase = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
    try {
      const res = await fetch(`${apiBase}/records/advice`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activity_name: title || "（活動名なし）",
          reflection: impression || "（感想なし）",
          skills: selectedSkills,
          tags: selectedTags,
        }),
      });
      if (!res.ok) throw new Error();
      const data: { advice: string } = await res.json();
      setAiFeedback(data.advice);
    } catch {
      setAiFeedback("アドバイスの取得に失敗しました");
    } finally {
      setIsLoadingFeedback(false);
    }
  };

  const locationMap: Record<string, string> = {
    学校: "school",
    地域: "local",
    家庭: "home",
  };

  const bgmMap: Record<string, string> = {
    なし: "none",
    "元気・わくわく": "bgm1",
    "集中・もくもく": "bgm2",
    "伝統的・日本": "bgm3",
    "達成感・できた！": "bgm4",
  };

  const handleSave = async () => {
    const missing: string[] = [];
    if (!title.trim()) missing.push("活動名を入力してください。");
    if (!date) missing.push("日付を入力してください。");
    if (!activityLocation) missing.push("活動場所を選んでください。");
    if (selectedSkills.length === 0) missing.push("わざを1つ以上選んでください。");
    if (!selectedFiles.after) missing.push("完成した写真を選んでください。");

    if (missing.length > 0) {
      setFormError(missing[0]);
      return;
    }

    setFormError(null);
    setIsSaving(true);
    setSaveProgress(10);

    const skillIds = selectedSkills
      .map((name) => SKILLS.find((s) => s.skill_name === name)?.skill_id)
      .filter((id): id is number => id !== undefined);

    const tagIds = selectedTags
      .map((name) => TAGS.find((t) => t.tag_name === name)?.tag_id)
      .filter((id): id is number => id !== undefined);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

    try {
      // 1. 体験記録を作成
      const recordRes = await fetch(`${apiUrl}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: DEMO_USER.user_id,
          activity_date: date,
          location: locationMap[activityLocation!],
          location_detail: activityLocation === "地域" ? locationDetail || null : null,
          activity_name: title,
          reflection: impression || null,
          bgm_type: bgmMap[selectedBgm],
          skill_ids: skillIds,
          tag_ids: tagIds,
        }),
      });
      if (!recordRes.ok) throw new Error("記録の保存に失敗しました");
      const { record_id } = await recordRes.json();
      setSaveProgress(30);

      // 2. メディアファイルをアップロード
      for (const slot of ["before", "process", "after"] as UploadSlot[]) {
        const file = selectedFiles[slot];
        if (!file) continue;
        const formData = new FormData();
        formData.append("media_type", slot);
        formData.append("file", file);
        const mediaRes = await fetch(`${apiUrl}/records/${record_id}/media`, {
          method: "POST",
          body: formData,
        });
        if (!mediaRes.ok) throw new Error(`ファイルのアップロードに失敗しました（${slot}）`);
      }
      setSaveProgress(50);

      // 3. ショート動画生成をキック
      const videoRes = await fetch(`${apiUrl}/records/${record_id}/short-video/generate`, {
        method: "POST",
      });
      if (!videoRes.ok) throw new Error("動画生成のリクエストに失敗しました");
      setSaveProgress(60);

      // 4. 動画生成完了をポーリング（最大3分）
      let progress = 60;
      for (let i = 0; i < 60; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const statusRes = await fetch(`${apiUrl}/records/${record_id}/short-video`);
        if (!statusRes.ok) break;
        const { status } = await statusRes.json();
        progress = Math.min(progress + 5, 95);
        setSaveProgress(progress);
        if (status === "done" || status === "failed") break;
      }

      setSaveProgress(100);
      setTimeout(() => {
        setIsSaving(false);
        onSave(record_id);
      }, 500);
    } catch (e) {
      setIsSaving(false);
      setFormError(e instanceof Error ? e.message : "エラーが発生しました");
    }
  };

  useEffect(() => {
    if (!isLoadingFeedback) return;
    const audio = new Audio("/ぴょこぴょこダンス.mp3");
    audio.loop = true;
    audio.volume = 0.15;
    audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isLoadingFeedback]);

  useEffect(() => {
    if (!isSaving) return;
    const audio = new Audio("/shamisen-samurai-rock_collabo.mp3");
    audio.loop = true;
    audio.volume = 0.15;
    audio.play().catch(() => {});
    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, [isSaving]);

  if (isSaving) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-black">
        <div className="relative z-10 flex flex-col items-center gap-4 px-6 py-8 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/v3.gif"
            alt="しばちゃんがたくみのわざを使って動画を編集しています"
            className="h-48 w-auto object-contain"
          />
          <h3 className="text-xl font-bold text-yellow-400">
            {"しばちゃんがたくみのわざを使って動画を編集しています..."}
          </h3>
          <p className="text-sm text-white/80">{"体験をまとめたショート動画を作成しています"}</p>
          <div className="w-64">
            <Progress value={Math.min(saveProgress, 100)} className="h-3" />
            <p className="mt-2 text-center text-sm font-semibold text-yellow-400">
              {Math.min(Math.round(saveProgress), 100)}%
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-2 py-4 pb-8">
      <button
        onClick={onBack}
        className="mb-4 flex items-center gap-2 rounded-xl border-2 border-primary bg-card px-4 py-2 text-lg font-bold text-primary transition-colors hover:bg-primary/5"
      >
        <ArrowLeft className="h-5 w-5" />
        {"戻る"}
      </button>

      <div className="w-full max-w-4xl mx-auto">
        {formError && (
          <div className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-lg font-semibold text-destructive">
            {formError}
          </div>
        )}
        {/* ⑩ タイトル・ステップ表記 */}
        <div className="mb-5">
          <h2 className="text-3xl font-bold text-foreground">{"新しい体験を記録する"}</h2>
          <div className="mt-3 flex items-center gap-2 text-base text-muted-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
              1
            </span>
            <span>{"写真や動画を入れる"}</span>
            <span className="text-muted-foreground/40">{"→"}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
              2
            </span>
            <span>{"活動や感想を書く"}</span>
            <span className="text-muted-foreground/40">{"→"}</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary">
              3
            </span>
            <span>{"動画を作る"}</span>
          </div>
        </div>

        <div className="flex flex-col gap-5">
          {/* ② 動画アップロード（一番上） */}
          <div>
            <label className="mb-1 block text-xl font-bold text-foreground">
              {"動画をアップロード"}
            </label>
            {/* ⑥ 案内文 */}
            <p className="mb-2 text-base text-muted-foreground">{"タップして動画を選んでね"}</p>
            <div className="grid grid-cols-3 gap-3">
              {(["before", "process", "after"] as UploadSlot[]).map((slot) => (
                <div key={slot} className="flex flex-col gap-2">
                  {/* ④ 日本語表記 */}
                  <span className="text-center text-base font-bold text-muted-foreground leading-tight">
                    {slotLabels[slot]}
                  </span>
                  <input
                    ref={fileInputRefs[slot]}
                    type="file"
                    accept="image/*,video/*"
                    className="hidden"
                    onChange={handleFileChange(slot)}
                  />
                  <button
                    onClick={() => fileInputRefs[slot].current?.click()}
                    className="relative flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 transition-all hover:border-primary/50 hover:bg-primary/10 overflow-hidden"
                  >
                    {previewImages[slot] ? (
                      previewTypes[slot] === "video" ? (
                        <video
                          src={previewImages[slot]!}
                          className="h-full w-full object-cover"
                          muted
                          playsInline
                        />
                      ) : (
                        <img
                          src={previewImages[slot]!}
                          alt={slotLabels[slot]}
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <>
                        <Upload className="h-7 w-7 text-primary" />
                        <span className="text-base text-muted-foreground">{"タップ"}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 日付 */}
          <div>
            <label htmlFor="date" className="mb-2 block text-xl font-bold text-foreground">
              {"日付"}
            </label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (formError) setFormError(null);
              }}
              className="min-h-14 w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-lg text-foreground transition-colors focus:border-primary focus:outline-none"
            />
          </div>

          {/* 活動名 */}
          <div>
            <label htmlFor="title" className="mb-2 block text-xl font-bold text-foreground">
              {"活動名"}
            </label>
            <div className="relative">
              <input
                id="title"
                type="text"
                maxLength={15}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="例：和釘づくり"
                className="min-h-14 w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-primary focus:outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-base font-medium text-muted-foreground">
                {title.length}/15
              </span>
            </div>
          </div>

          {/* ③ 活動場所（活動名の下）① アイコン付き一行表記 */}
          <div>
            <label className="mb-2 block text-xl font-bold text-foreground">{"活動場所"}</label>
            <div className="flex gap-3">
              {(["学校", "地域", "家庭"] as ActivityLocation[]).map((loc) => (
                <button
                  key={loc}
                  onClick={() => {
                    setActivityLocation(loc);
                    if (formError) setFormError(null);
                  }}
                  className={`flex flex-1 min-h-14 items-center justify-center gap-2 rounded-xl border-2 text-xl font-bold transition-all ${
                    activityLocation === loc
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  <span className="text-xl">{locationEmojis[loc!]}</span>
                  {loc}
                </button>
              ))}
            </div>

            {/* 地域を選んだときだけ表示 */}
            {activityLocation === "地域" && (
              <div className="mt-3">
                <input
                  type="text"
                  maxLength={30}
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="企業名、施設名、イベント名のどれか一つを入力してね！"
                  className="min-h-14 w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-primary focus:outline-none"
                />
              </div>
            )}
          </div>

          {/* わざ選択 */}
          <div>
            <label className="mb-1 block text-xl font-bold text-foreground">{"今回のわざ"}</label>
            <p className="mb-2 text-base text-muted-foreground">
              {"使った「わざ」を1つ以上選ぼう"}
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {skillItems.map((skill) => {
                const Icon = skillIcons[skill.icon];
                const isSelected = selectedSkills.includes(skill.label);
                return (
                  <button
                    key={skill.id}
                    onClick={() => {
                      toggleSkill(skill.label);
                      if (formError) setFormError(null);
                    }}
                    className={`relative flex min-h-[100px] flex-col items-center justify-center gap-2 rounded-2xl border-2 px-3 py-4 text-lg font-bold transition-all ${
                      isSelected
                        ? `border-${skill.color} bg-${skill.color}/10 text-${skill.color}`
                        : "border-border bg-card text-muted-foreground hover:border-primary/30 hover:bg-secondary"
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: `var(--${skill.color})`,
                            backgroundColor: `color-mix(in srgb, var(--${skill.color}) 10%, transparent)`,
                            color: `var(--${skill.color})`,
                          }
                        : undefined
                    }
                  >
                    {isSelected && (
                      <div
                        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
                        style={{ backgroundColor: `var(--${skill.color})` }}
                      >
                        <Check className="h-3 w-3 text-card" />
                      </div>
                    )}
                    <Icon className="h-8 w-8" />
                    <span className="text-center text-base leading-tight">{skill.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* タグ選択 */}
          <div>
            <label className="mb-1 block text-xl font-bold text-foreground">
              {"タグをつけよう"}
            </label>
            <p className="mb-2 text-base text-muted-foreground">
              {"この体験にぴったりな「タグ」を1つ以上選ぼう"}
            </p>
            <div className="flex flex-wrap gap-3">
              {tagOptions.map((tag) => {
                const isSelected = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`min-h-12 rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-all ${
                      isSelected
                        ? "border-accent bg-accent text-accent-foreground shadow-sm"
                        : "border-border bg-card text-muted-foreground hover:border-accent/40 hover:bg-accent/5"
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 感想（200文字）⑨ プレースホルダー質問形式 */}
          <div>
            <label htmlFor="impression" className="mb-2 block text-xl font-bold text-foreground">
              {"感想"}
            </label>
            <div className="relative">
              <textarea
                id="impression"
                maxLength={200}
                value={impression}
                onChange={(e) => setImpression(e.target.value)}
                placeholder={
                  "どこがむずかしかった？\nうまくできたところは？\nつぎやってみたいことは？"
                }
                rows={4}
                className="w-full rounded-xl border-2 border-input bg-card px-4 py-3 text-lg text-foreground placeholder:text-muted-foreground/50 transition-colors focus:border-primary focus:outline-none"
              />
              <span className="absolute bottom-3 right-4 text-base font-medium text-muted-foreground">
                {impression.length}/200
              </span>
            </div>
          </div>

          {/* ⑤ しばちゃんアドバイスボタン */}
          <button
            onClick={handleAdvice}
            disabled={isLoadingFeedback}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-yellow-400 bg-yellow-50 py-3 text-xl font-bold text-yellow-700 transition-all hover:bg-yellow-100"
          >
            {isLoadingFeedback ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Image src="/shiba-hammer.png" alt="しばちゃん" width={48} height={48} />
            )}
            {"しばちゃんの感想アドバイス"}
          </button>

          {/* v5.gif ローディングオーバーレイ */}
          {isLoadingFeedback && (
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50">
              <Image src="/v5.gif" alt="しばちゃんが考え中..." width={160} height={160} />
              <p className="mt-4 text-yellow-300 font-bold text-lg">
                {"しばちゃんがさゆりさんの感想を読んでいます..."}
              </p>
            </div>
          )}

          {/* ⑤ しばちゃんフィードバック欄 */}
          {aiFeedback && (
            <div className="rounded-2xl border-2 border-yellow-300 bg-yellow-50 p-4">
              <p className="text-xl font-bold text-yellow-800 mb-1">{"しばちゃんからのお返事"}</p>
              <p className="text-lg text-yellow-700">{aiFeedback}</p>
            </div>
          )}

          {/* ⑧ BGM選択ボタン */}
          <div>
            <label className="mb-2 block text-xl font-bold text-foreground">
              <span className="flex items-center gap-2">
                <Music className="h-6 w-6" />
                {"BGMを選ぼう"}
              </span>
            </label>
            <div className="flex flex-wrap gap-3">
              {bgmOptions.map((bgm) => (
                <button
                  key={bgm}
                  onClick={() => setSelectedBgm(bgm)}
                  className={`min-h-12 rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-all ${
                    selectedBgm === bgm
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40"
                  }`}
                >
                  {bgm}
                </button>
              ))}
            </div>
          </div>

          {/* ⑦ 統合ボタン */}
          <button
            onClick={handleSave}
            className="mt-2 flex min-h-16 w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 text-2xl font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90"
          >
            <Video className="h-7 w-7" />
            {"記録して動画を作る"}
          </button>
        </div>
      </div>
    </div>
  );
}
