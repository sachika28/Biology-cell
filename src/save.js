const STORAGE_KEY = "biology_cell_g0390_save_v1";

const DEFAULT_SAVE = {
  bestScore: 0,
  highestLevel: 1,
  discovered: [],
  muted: false,
  walkthroughSeen: false,
  difficulty: "medium",
  starsByLevel: {},
  largeText: false,
  reducedMotion: false,
  highContrast: false,
};

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, discovered: [] };
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
      highestLevel: Number.isFinite(parsed.highestLevel) ? Math.max(1, parsed.highestLevel) : 1,
      discovered: Array.isArray(parsed.discovered) ? [...new Set(parsed.discovered)] : [],
      muted: Boolean(parsed.muted),
      walkthroughSeen: Boolean(parsed.walkthroughSeen),
      difficulty: ["easy", "medium", "hard"].includes(parsed.difficulty) ? parsed.difficulty : "medium",
      starsByLevel: parsed.starsByLevel && typeof parsed.starsByLevel === "object" ? { ...parsed.starsByLevel } : {},
      largeText: Boolean(parsed.largeText),
      reducedMotion: Boolean(parsed.reducedMotion),
      highContrast: Boolean(parsed.highContrast),
    };
  } catch {
    return { ...DEFAULT_SAVE, discovered: [] };
  }
}

export function writeSave(data) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors (e.g., private browsing).
  }
}
