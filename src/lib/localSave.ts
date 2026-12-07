// Local save for what's inherently per-device: the win streak and the
// stats achievements are computed from.
// Identity and leaderboard standing live in Supabase (lib/supabase.ts
// ensureSession + lib/leaderboard.ts) — the cached displayName here is just
// so the header can render before the profile fetch resolves, never the
// source of truth.
const KEY = "wordezySearch.save.v1";

export interface SaveData {
  lastSolvedDate: string | null;
  streak: number;
  displayName: string | null;
  /** Stats achievements.ts reads — see data/achievements.ts. */
  totalDailyWins: number;
  bestDailyTimeMs: number | null;
  maxStreak: number;
  /** Theme ids solved at least once in daily mode. */
  themesCleared: string[];
  unlockedAchievements: string[];
}

const DEFAULTS: SaveData = {
  lastSolvedDate: null,
  streak: 0,
  displayName: null,
  totalDailyWins: 0,
  bestDailyTimeMs: null,
  maxStreak: 0,
  themesCleared: [],
  unlockedAchievements: [],
};

function read(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULTS };
    const { unlockedUnlimited: _u, lastUnlimitedDifficulty: _d, ...parsed } = JSON.parse(raw); // from the removed Classic Unlimited
    return { ...DEFAULTS, ...parsed };
  } catch {
    return { ...DEFAULTS };
  }
}

function write(data: SaveData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable (private mode, etc.) */
  }
}

export const localSave = {
  get: read,

  /** Records a daily win's streak, stats, theme coverage, and best time.
   *  The streak/total-wins count once per calendar day. */
  recordDailyWin(date: string, themeId: string, timeMs: number): SaveData {
    const data = read();
    data.bestDailyTimeMs = data.bestDailyTimeMs === null ? timeMs : Math.min(data.bestDailyTimeMs, timeMs);
    if (!data.themesCleared.includes(themeId)) data.themesCleared = [...data.themesCleared, themeId];

    if (data.lastSolvedDate !== date) {
      const yesterday = new Date(Date.parse(date + "T00:00:00Z") - 86400000).toISOString().slice(0, 10);
      data.streak = data.lastSolvedDate === yesterday ? data.streak + 1 : 1;
      data.lastSolvedDate = date;
      data.maxStreak = Math.max(data.maxStreak, data.streak);
      data.totalDailyWins += 1;
    }
    write(data);
    return data;
  },

  setUnlockedAchievements(ids: string[]): SaveData {
    const data = read();
    data.unlockedAchievements = ids;
    write(data);
    return data;
  },

  setDisplayName(name: string): SaveData {
    const data = read();
    data.displayName = name.trim().slice(0, 20) || null;
    write(data);
    return data;
  },
};
