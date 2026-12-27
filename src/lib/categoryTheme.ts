export interface CategoryTone {
  badgeClass: string;
  accentLine: string;
  textClass: string;
  dotColor: string;
}

const DEFAULT_TONE: CategoryTone = {
  badgeClass:
    "border-[var(--color-accent-soft-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-brand)]",
  accentLine: "via-[var(--color-accent-brand)]",
  textClass: "text-[var(--color-accent-brand)]",
  dotColor: "var(--color-accent-brand)",
};

const CATEGORY_TONES: Record<string, CategoryTone> = {
  "image-tools": {
    badgeClass:
      "border-[#b64e32]/25 bg-[#b64e32]/10 text-[#b64e32] dark:border-[#d46a4a]/28 dark:bg-[#d46a4a]/12 dark:text-[#e08366]",
    accentLine: "via-[#d46a4a]",
    textClass: "text-[#b64e32] dark:text-[#e08366]",
    dotColor: "#d46a4a",
  },
  "pdf-tools": {
    badgeClass:
      "border-[#9e3c3c]/25 bg-[#9e3c3c]/10 text-[#9e3c3c] dark:border-[#cc6a6a]/28 dark:bg-[#cc6a6a]/12 dark:text-[#da8282]",
    accentLine: "via-[#cc6a6a]",
    textClass: "text-[#9e3c3c] dark:text-[#da8282]",
    dotColor: "#cc6a6a",
  },
  "video-audio-tools": {
    badgeClass:
      "border-[#9f6b1f]/25 bg-[#9f6b1f]/10 text-[#8f5f18] dark:border-[#d4a259]/28 dark:bg-[#d4a259]/12 dark:text-[#dfb26f]",
    accentLine: "via-[#d4a259]",
    textClass: "text-[#8f5f18] dark:text-[#dfb26f]",
    dotColor: "#d4a259",
  },
  "unit-converters": {
    badgeClass:
      "border-[#3f7d63]/25 bg-[#3f7d63]/10 text-[#356b54] dark:border-[#6fb092]/28 dark:bg-[#6fb092]/12 dark:text-[#86c2a6]",
    accentLine: "via-[#6fb092]",
    textClass: "text-[#356b54] dark:text-[#86c2a6]",
    dotColor: "#6fb092",
  },
  calculators: {
    badgeClass:
      "border-[#3d5e78]/25 bg-[#3d5e78]/10 text-[#355269] dark:border-[#7aa0bf]/28 dark:bg-[#7aa0bf]/12 dark:text-[#91b5d1]",
    accentLine: "via-[#7aa0bf]",
    textClass: "text-[#355269] dark:text-[#91b5d1]",
    dotColor: "#7aa0bf",
  },
  "developer-text-tools": {
    badgeClass:
      "border-[#6f5843]/25 bg-[#6f5843]/10 text-[#604a37] dark:border-[#b49a81]/28 dark:bg-[#b49a81]/12 dark:text-[#c7b09a]",
    accentLine: "via-[#b49a81]",
    textClass: "text-[#604a37] dark:text-[#c7b09a]",
    dotColor: "#b49a81",
  },
};

export function getCategoryTone(categoryId: string): CategoryTone {
  return CATEGORY_TONES[categoryId] ?? DEFAULT_TONE;
}
