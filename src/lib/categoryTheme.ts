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
  "design-css": {
    badgeClass:
      "border-[#a84b62]/25 bg-[#a84b62]/10 text-[#923c52] dark:border-[#d98499]/28 dark:bg-[#d98499]/12 dark:text-[#e39db0]",
    accentLine: "via-[#d98499]",
    textClass: "text-[#923c52] dark:text-[#e39db0]",
    dotColor: "#d98499",
  },
  "data-formats": {
    badgeClass:
      "border-[#2f6f73]/25 bg-[#2f6f73]/10 text-[#265c60] dark:border-[#6cb2b6]/28 dark:bg-[#6cb2b6]/12 dark:text-[#87c4c7]",
    accentLine: "via-[#6cb2b6]",
    textClass: "text-[#265c60] dark:text-[#87c4c7]",
    dotColor: "#6cb2b6",
  },
  "text-writing": {
    badgeClass:
      "border-[#6b5070]/25 bg-[#6b5070]/10 text-[#5b4160] dark:border-[#ad8fb3]/28 dark:bg-[#ad8fb3]/12 dark:text-[#c2a8c7]",
    accentLine: "via-[#ad8fb3]",
    textClass: "text-[#5b4160] dark:text-[#c2a8c7]",
    dotColor: "#ad8fb3",
  },
  "security-crypto": {
    badgeClass:
      "border-[#32634e]/25 bg-[#32634e]/10 text-[#28513f] dark:border-[#63a88b]/28 dark:bg-[#63a88b]/12 dark:text-[#7dbda2]",
    accentLine: "via-[#63a88b]",
    textClass: "text-[#28513f] dark:text-[#7dbda2]",
    dotColor: "#63a88b",
  },
  "business-finance": {
    badgeClass:
      "border-[#8f6219]/25 bg-[#8f6219]/10 text-[#785112] dark:border-[#d6a354]/28 dark:bg-[#d6a354]/12 dark:text-[#e1b773]",
    accentLine: "via-[#d6a354]",
    textClass: "text-[#785112] dark:text-[#e1b773]",
    dotColor: "#d6a354",
  },
  "developer-utilities": {
    badgeClass:
      "border-[#3e5b73]/25 bg-[#3e5b73]/10 text-[#334c61] dark:border-[#84a6c2]/28 dark:bg-[#84a6c2]/12 dark:text-[#9cb9d1]",
    accentLine: "via-[#84a6c2]",
    textClass: "text-[#334c61] dark:text-[#9cb9d1]",
    dotColor: "#84a6c2",
  },
};

export function getCategoryTone(categoryId: string): CategoryTone {
  return CATEGORY_TONES[categoryId] ?? DEFAULT_TONE;
}
