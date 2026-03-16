export interface Experience {
  id: string
  date: string
  title: string
  image: string
  skills: string[]
  tags: string[]
  kodawari: string
  nextChallenge: string
  aiComment: string
  year: number
  semester: "first" | "second"
}

export interface SkillItem {
  id: string
  label: string
  icon: string
  color: string
}

export const skillItems: SkillItem[] = [
  { id: "hammer", label: "たたく・こねる", icon: "Hammer", color: "skill-hammer" },
  { id: "fire", label: "熱する", icon: "Flame", color: "skill-fire" },
  { id: "cut", label: "切る", icon: "Scissors", color: "skill-cut" },
  { id: "polish", label: "削る・みがく", icon: "Sparkles", color: "skill-polish" },
  { id: "build", label: "つなげる・組みたて", icon: "Puzzle", color: "skill-build" },
  { id: "paint", label: "描く・塗る", icon: "Paintbrush", color: "skill-paint" },
]

export const tagOptions: string[] = [
  "#匠の技",
  "#工夫した",
  "#失敗から学んだ",
  "#新発見",
  "#一緒にやった",
  "#最後までやりぬいた",
  "#こだわり派",
  "#丁寧",
  "#自信作",
  "#お気に入り"
]
