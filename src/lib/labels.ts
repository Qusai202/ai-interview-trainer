import type { ExperienceLevel, Track } from "../engine/types";

export const LEVEL_LABELS: Record<ExperienceLevel, string> = {
  junior: "مبتدئ",
  mid: "متوسط",
  senior: "خبير",
};

export const TRACK_LABELS: Record<Track, string> = {
  frontend: "واجهات",
  backend: "خادم",
  general: "عام",
};

export function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("ar", { dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return iso;
  }
}
