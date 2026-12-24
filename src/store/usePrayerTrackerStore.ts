import { create } from "zustand";

export type PrayerKey = "fajr" | "dhuhr" | "asr" | "maghrib" | "isha";

export interface PrayerTrackerItem {
  key: PrayerKey;
  nameAr: string;
  icon: string;
}

export const TRACKED_PRAYERS: PrayerTrackerItem[] = [
  { key: "fajr", nameAr: "الفجر", icon: "🌙" },
  { key: "dhuhr", nameAr: "الظهر", icon: "☀️" },
  { key: "asr", nameAr: "العصر", icon: "🌤️" },
  { key: "maghrib", nameAr: "المغرب", icon: "🌇" },
  { key: "isha", nameAr: "العشاء", icon: "🌃" },
];

const STORAGE_KEY = "rehab_prayer_tracker_data";
const MAX_HISTORY_DAYS = 60;

export function formatDateString(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  return formatDateString(new Date());
}

const defaultCompleted: Record<PrayerKey, boolean> = {
  fajr: false,
  dhuhr: false,
  asr: false,
  maghrib: false,
  isha: false,
};

interface NativeBridge {
  updatePrayerCompleted?: (prayerKey: string, completed: boolean) => void;
  getPrayerCompletedState?: () => string;
}

function getNativeBridge(): NativeBridge | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.AndroidBridge || null;
}

function pruneHistory(
  history: Record<string, Record<PrayerKey, boolean>>
): Record<string, Record<PrayerKey, boolean>> {
  const keys = Object.keys(history).sort();
  if (keys.length <= MAX_HISTORY_DAYS) return history;
  const keep = keys.slice(keys.length - MAX_HISTORY_DAYS);
  const next: Record<string, Record<PrayerKey, boolean>> = {};
  for (const k of keep) next[k] = history[k];
  return next;
}

function loadInitialData(): {
  date: string;
  completed: Record<PrayerKey, boolean>;
  history: Record<string, Record<PrayerKey, boolean>>;
} {
  const today = getTodayDateString();
  let mergedCompleted = { ...defaultCompleted };
  let history: Record<string, Record<PrayerKey, boolean>> = {};

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.history && typeof parsed.history === "object") {
        history = parsed.history;
      }
      if (parsed.date && parsed.completed) {
        history[parsed.date] = { ...defaultCompleted, ...parsed.completed };
      }
      if (parsed.date === today && parsed.completed) {
        mergedCompleted = { ...mergedCompleted, ...parsed.completed };
      } else if (history[today]) {
        mergedCompleted = { ...defaultCompleted, ...history[today] };
      }
    }
  } catch (e) {
    console.warn("Failed to read prayer tracker from localStorage:", e);
  }

  // Reconcile with Native Android SharedPreferences state (authoritative for today in WebView)
  try {
    const bridge = getNativeBridge();
    if (bridge?.getPrayerCompletedState) {
      const nativeRaw = bridge.getPrayerCompletedState();
      if (nativeRaw) {
        const nativeParsed = JSON.parse(nativeRaw);
        if (nativeParsed.date === today && nativeParsed.completed) {
          for (const item of TRACKED_PRAYERS) {
            if (typeof nativeParsed.completed[item.key] === "boolean") {
              mergedCompleted[item.key] = Boolean(nativeParsed.completed[item.key]);
            }
          }
        }
      }
    }
  } catch (e) {
    console.warn("Failed to read prayer tracker from native bridge:", e);
  }

  history = pruneHistory({ ...history, [today]: mergedCompleted });
  persistData(today, mergedCompleted, history);
  return { date: today, completed: mergedCompleted, history };
}

function persistData(
  date: string,
  completed: Record<PrayerKey, boolean>,
  history: Record<string, Record<PrayerKey, boolean>>
) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ date, completed, history }));
  } catch (e) {
    console.warn("Failed to write prayer tracker to localStorage:", e);
  }
}

export interface DayCommitmentEntry {
  date: string;
  dayLabel: string;
  count: number;
  percent: number;
  isToday: boolean;
}

export interface PrayerTrackerStore {
  date: string;
  completed: Record<PrayerKey, boolean>;
  history: Record<string, Record<PrayerKey, boolean>>;
  togglePrayer: (key: PrayerKey) => void;
  setPrayerCompleted: (key: PrayerKey, isCompleted: boolean) => void;
  syncWithNativeAndToday: () => void;
  resetToday: () => void;
  getCompletedCount: () => number;
  getProgressPercentage: () => number;
  isAllCompleted: () => boolean;
  getCurrentStreak: () => number;
  getWeeklyStats: () => { days: DayCommitmentEntry[]; averagePercent: number; totalPrayers: number };
  getMonthlyStats: () => { averagePercent: number; totalPrayers: number; fullDays: number };
  getWeakestPrayer: () => { key: PrayerKey; nameAr: string; missedCount: number } | null;
}

const ARABIC_SHORT_DAYS = ["أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

export const usePrayerTrackerStore = create<PrayerTrackerStore>((set, get) => {
  const initial = loadInitialData();

  return {
    date: initial.date,
    completed: initial.completed,
    history: initial.history,

    togglePrayer: (key: PrayerKey) => {
      const today = getTodayDateString();
      const current = get();
      const activeCompleted =
        current.date === today ? current.completed : { ...defaultCompleted };
      const nextVal = !activeCompleted[key];
      const updated = { ...activeCompleted, [key]: nextVal };
      const nextHistory = pruneHistory({ ...current.history, [today]: updated });

      persistData(today, updated, nextHistory);
      set({ date: today, completed: updated, history: nextHistory });

      try {
        const bridge = getNativeBridge();
        if (bridge?.updatePrayerCompleted) {
          bridge.updatePrayerCompleted(key, nextVal);
        }
      } catch (err) {
        console.warn("Android prayer sync error:", err);
      }
    },

    setPrayerCompleted: (key: PrayerKey, isCompleted: boolean) => {
      const today = getTodayDateString();
      const current = get();
      const activeCompleted =
        current.date === today ? current.completed : { ...defaultCompleted };
      if (current.date === today && activeCompleted[key] === isCompleted) return;

      const updated = { ...activeCompleted, [key]: isCompleted };
      const nextHistory = pruneHistory({ ...current.history, [today]: updated });
      persistData(today, updated, nextHistory);
      set({ date: today, completed: updated, history: nextHistory });

      try {
        const bridge = getNativeBridge();
        if (bridge?.updatePrayerCompleted) {
          bridge.updatePrayerCompleted(key, isCompleted);
        }
      } catch (err) {
        console.warn("Android prayer sync error:", err);
      }
    },

    syncWithNativeAndToday: () => {
      const today = getTodayDateString();
      const current = get();
      let baseCompleted =
        current.date === today ? { ...current.completed } : { ...defaultCompleted };
      let changed = current.date !== today;

      try {
        const bridge = getNativeBridge();
        if (bridge?.getPrayerCompletedState) {
          const nativeRaw = bridge.getPrayerCompletedState();
          if (nativeRaw) {
            const nativeParsed = JSON.parse(nativeRaw);
            if (nativeParsed.date === today && nativeParsed.completed) {
              for (const item of TRACKED_PRAYERS) {
                const nativeVal = Boolean(nativeParsed.completed[item.key]);
                if (baseCompleted[item.key] !== nativeVal) {
                  baseCompleted[item.key] = nativeVal;
                  changed = true;
                }
              }
            }
          }
        }
      } catch (_) {}

      if (changed) {
        const nextHistory = pruneHistory({ ...current.history, [today]: baseCompleted });
        persistData(today, baseCompleted, nextHistory);
        set({ date: today, completed: baseCompleted, history: nextHistory });
      }
    },

    resetToday: () => {
      const today = getTodayDateString();
      const updated = { ...defaultCompleted };
      const nextHistory = pruneHistory({ ...get().history, [today]: updated });
      persistData(today, updated, nextHistory);
      set({ date: today, completed: updated, history: nextHistory });
    },

    getCompletedCount: () => {
      const { date, completed } = get();
      if (date !== getTodayDateString()) return 0;
      return Object.values(completed).filter(Boolean).length;
    },

    getProgressPercentage: () => {
      const count = get().getCompletedCount();
      return Math.round((count / 5) * 100);
    },

    isAllCompleted: () => {
      return get().getCompletedCount() === 5;
    },

    getCurrentStreak: () => {
      const { history, date, completed } = get();
      const todayStr = getTodayDateString();
      const map = { ...history, [date]: completed };

      let streak = 0;
      const cursor = new Date();
      // If today already has all 5 completed, count starting today; otherwise start checking from yesterday
      const todayEntry = map[todayStr];
      const todayComplete = todayEntry && Object.values(todayEntry).filter(Boolean).length === 5;
      if (!todayComplete) {
        cursor.setDate(cursor.getDate() - 1);
      }

      for (let i = 0; i < MAX_HISTORY_DAYS; i++) {
        const key = formatDateString(cursor);
        const rec = map[key];
        if (rec && Object.values(rec).filter(Boolean).length === 5) {
          streak++;
          cursor.setDate(cursor.getDate() - 1);
        } else {
          break;
        }
      }
      return streak;
    },

    getWeeklyStats: () => {
      const { history, date, completed } = get();
      const todayStr = getTodayDateString();
      const map = { ...history, [date]: completed };
      const days: DayCommitmentEntry[] = [];
      let totalPrayers = 0;

      for (let offset = 6; offset >= 0; offset--) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const key = formatDateString(d);
        const rec = map[key];
        const count = rec ? Object.values(rec).filter(Boolean).length : 0;
        totalPrayers += count;
        days.push({
          date: key,
          dayLabel: ARABIC_SHORT_DAYS[d.getDay()],
          count,
          percent: Math.round((count / 5) * 100),
          isToday: key === todayStr,
        });
      }

      const averagePercent = Math.round((totalPrayers / (7 * 5)) * 100);
      return { days, averagePercent, totalPrayers };
    },

    getMonthlyStats: () => {
      const { history, date, completed } = get();
      const map = { ...history, [date]: completed };
      let totalPrayers = 0;
      let fullDays = 0;
      let trackedDays = 0;

      for (let offset = 0; offset < 30; offset++) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const key = formatDateString(d);
        const rec = map[key];
        if (rec) {
          const count = Object.values(rec).filter(Boolean).length;
          if (count > 0 || offset === 0) {
            trackedDays++;
            totalPrayers += count;
            if (count === 5) fullDays++;
          }
        }
      }

      const denom = Math.max(1, trackedDays) * 5;
      return {
        averagePercent: Math.round((totalPrayers / denom) * 100),
        totalPrayers,
        fullDays,
      };
    },

    getWeakestPrayer: () => {
      const { history, date, completed } = get();
      const map = { ...history, [date]: completed };
      const missed: Record<PrayerKey, number> = {
        fajr: 0,
        dhuhr: 0,
        asr: 0,
        maghrib: 0,
        isha: 0,
      };
      let activeDays = 0;

      for (let offset = 0; offset < 14; offset++) {
        const d = new Date();
        d.setDate(d.getDate() - offset);
        const key = formatDateString(d);
        const rec = map[key];
        if (rec && Object.values(rec).some(Boolean)) {
          activeDays++;
          for (const item of TRACKED_PRAYERS) {
            if (!rec[item.key]) missed[item.key]++;
          }
        }
      }

      if (activeDays === 0) return null;
      let worst: PrayerTrackerItem | null = null;
      let maxMissed = 0;
      for (const item of TRACKED_PRAYERS) {
        if (missed[item.key] > maxMissed) {
          maxMissed = missed[item.key];
          worst = item;
        }
      }
      if (!worst || maxMissed === 0) return null;
      return { key: worst.key, nameAr: worst.nameAr, missedCount: maxMissed };
    },
  };
});

// Real-time listener for prayer completions triggered from Native Android Notification Actions
if (typeof window !== "undefined") {
  window.addEventListener("rehab-prayer-completed", ((event: CustomEvent<any>) => {
    const detail = event.detail;
    if (typeof detail === "string") {
      const rawKey = detail.toLowerCase() as PrayerKey;
      if (
        rawKey === "fajr" ||
        rawKey === "dhuhr" ||
        rawKey === "asr" ||
        rawKey === "maghrib" ||
        rawKey === "isha"
      ) {
        usePrayerTrackerStore.getState().setPrayerCompleted(rawKey, true);
      }
    } else if (detail && typeof detail === "object" && typeof detail.key === "string") {
      const rawKey = detail.key.toLowerCase() as PrayerKey;
      const isDone = typeof detail.completed === "boolean" ? detail.completed : true;
      if (
        rawKey === "fajr" ||
        rawKey === "dhuhr" ||
        rawKey === "asr" ||
        rawKey === "maghrib" ||
        rawKey === "isha"
      ) {
        usePrayerTrackerStore.getState().setPrayerCompleted(rawKey, isDone);
      }
    }
  }) as EventListener);

  const handleSync = () => {
    usePrayerTrackerStore.getState().syncWithNativeAndToday();
  };

  window.addEventListener("rehab-app-resumed", handleSync);
  window.addEventListener("rehab-day-changed", handleSync);
  window.addEventListener("focus", handleSync);
  window.addEventListener("pageshow", handleSync);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      handleSync();
    }
  });

  // Periodic 30-second midnight date rollover watchdog so tracker resets at 00:00 even while app stays open
  window.setInterval(() => {
    const today = getTodayDateString();
    if (usePrayerTrackerStore.getState().date !== today) {
      usePrayerTrackerStore.getState().syncWithNativeAndToday();
    }
  }, 30_000);
}
