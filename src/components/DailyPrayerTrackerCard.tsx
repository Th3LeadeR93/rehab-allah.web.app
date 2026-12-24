import { useEffect, useMemo, useRef, useState } from "react";
import {
  usePrayerTrackerStore,
  TRACKED_PRAYERS,
  getTodayDateString,
  type PrayerKey,
} from "../store/usePrayerTrackerStore";
import { Check, Flame } from "lucide-react";
import { triggerHaptic } from "../utils/haptics";
import { PrayerPeriodIcon, TasbeehIcon } from "./IslamicIcons";
import PostPrayerAzkarDrawer from "./PostPrayerAzkarDrawer";

/** C1: Progressive eloquent Arabic encouragement messages per completion milestone */
function getEncouragementSubtitle(completedCount: number): string {
  switch (completedCount) {
    case 0:
      return "ابدأ يومك في معية الله وسجّل صلواتك الخمس";
    case 1:
      return "بداية مباركة، ثبتك الله وأعانك على بقية الفروض";
    case 2:
      return "خطوات ثابتة نحو الطمأنينة والسكينة، واصل المسير";
    case 3:
      return "أكثر من نصف الفروض أُنجزت، بارك الله في همّتك";
    case 4:
      return "بقيت فريضة واحدة لإتمام نور يومك بالكامل";
    default:
      return "تقبّل الله صلواتك وأتمّ عليك نوره وسكينته";
  }
}

export default function DailyPrayerTrackerCard() {
  const date = usePrayerTrackerStore((s) => s.date);
  const completed = usePrayerTrackerStore((s) => s.completed);
  const history = usePrayerTrackerStore((s) => s.history);
  const togglePrayer = usePrayerTrackerStore((s) => s.togglePrayer);
  const syncWithNativeAndToday = usePrayerTrackerStore(
    (s) => s.syncWithNativeAndToday
  );
  const getCurrentStreak = usePrayerTrackerStore((s) => s.getCurrentStreak);

  const [azkarDrawerOpen, setAzkarDrawerOpen] = useState(false);
  const [lastCompletedLabel, setLastCompletedLabel] = useState<string | undefined>(undefined);

  // Sync with Native Android SharedPreferences & verify today's date on mount and visibility resume
  useEffect(() => {
    syncWithNativeAndToday();
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        syncWithNativeAndToday();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [syncWithNativeAndToday]);

  const isToday = date === getTodayDateString();
  const activeCompleted = isToday
    ? completed
    : { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };

  const completedCount = Object.values(activeCompleted).filter(Boolean).length;
  const targetPercent = Math.round((completedCount / 5) * 100);
  const allDone = completedCount === 5;
  const streak = useMemo(() => getCurrentStreak(), [history, completed, getCurrentStreak]);

  // Smoothly animated progress percentage for micro-interaction polish
  const [animatedPercent, setAnimatedPercent] = useState(targetPercent);
  const animFrameRef = useRef<number | null>(null);
  const currentPercentRef = useRef(targetPercent);

  useEffect(() => {
    const startVal = currentPercentRef.current;
    const endVal = targetPercent;
    if (startVal === endVal) return;

    const duration = 520;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (endVal - startVal) * eased);
      currentPercentRef.current = val;
      setAnimatedPercent(val);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      }
    };

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(step);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [targetPercent]);

  const handleToggle = (key: PrayerKey, nameAr: string) => {
    const willBeDone = !activeCompleted[key];
    triggerHaptic(40);
    togglePrayer(key);
    if (willBeDone) {
      setLastCompletedLabel(`صلاة ${nameAr}`);
    }
  };

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (circumference * targetPercent) / 100;

  return (
    <div
      data-prayer-tracker="true"
      className="mt-4 md:mt-5 relative overflow-hidden rounded-2xl rehab-glass-card p-3.5 sm:p-4 md:p-5 font-amiri"
      dir="rtl"
    >
      {/* Subtle background ambient glow */}
      <div className="absolute top-0 right-0 -mr-16 -mt-16 w-44 h-44 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-44 h-44 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

      {/* Header and Progress Ring */}
      <div className="flex items-center justify-between gap-3 sm:gap-4 mb-3.5 sm:mb-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="w-7 h-7 rounded-lg bg-amber-500/12 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <TasbeehIcon className="w-4 h-4" />
            </div>
            <h3 className="text-sm sm:text-base md:text-lg font-bold text-amber-400 truncate">
              متتبع الصلوات اليومية
            </h3>
            {streak >= 1 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] text-amber-300 font-sans font-semibold">
                <Flame className="w-3 h-3 text-amber-400" />
                {streak} {streak === 1 ? "يوم" : "أيام"}
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs text-slate-300/90 mt-1 leading-relaxed">
            {getEncouragementSubtitle(completedCount)}
          </p>
        </div>

        {/* Circular Progress Gauge */}
        <div className="relative flex items-center justify-center shrink-0">
          <svg className="w-15 h-15 sm:w-16 sm:h-16 -rotate-90" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke="rgba(212, 175, 55, 0.16)"
              strokeWidth="5"
            />
            <circle
              cx="40"
              cy="40"
              r={radius}
              fill="none"
              stroke={allDone ? "#10b981" : "#d4af37"}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition:
                  "stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.4s ease",
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className={`text-xs md:text-sm font-bold font-mono leading-none transition-colors duration-300 rehab-tabular ${
                allDone ? "text-emerald-400" : "text-amber-400"
              }`}
            >
              {completedCount}/5
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-300 mt-0.5 font-sans font-semibold rehab-tabular">
              {animatedPercent}%
            </span>
          </div>
        </div>
      </div>

      {/* 5 Prayers Toggle Grid — strictly for prayer completion tracking (ZERO speaker icons!) */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5">
        {TRACKED_PRAYERS.map((prayer) => {
          const isDone = !!activeCompleted[prayer.key];

          return (
            <button
              key={prayer.key}
              type="button"
              onClick={() => handleToggle(prayer.key, prayer.nameAr)}
              className={`relative flex flex-col items-center justify-center py-2.5 px-1 sm:px-2 rounded-xl transition-all duration-300 border select-none group active:scale-95 ${
                isDone
                  ? "bg-gradient-to-b from-amber-500/25 via-amber-500/12 to-amber-500/5 border-amber-400/80 shadow-md shadow-amber-500/15"
                  : "rehab-glass-subtle hover:border-amber-500/35 hover:bg-slate-800/75"
              }`}
              aria-pressed={isDone}
              aria-label={`تسجيل أداء صلاة ${prayer.nameAr}`}
            >
              {/* Checkmark circle */}
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center mb-1.5 transition-all duration-300 ${
                  isDone
                    ? "bg-amber-400 text-slate-950 shadow-sm shadow-amber-400/40 tracker-check-pop"
                    : "border border-slate-500/80 group-hover:border-amber-400/60 bg-slate-900/70"
                }`}
              >
                {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </div>

              {/* Custom Islamic SVG Icon & Name */}
              <div
                className={`mb-0.5 transition-colors ${
                  isDone ? "text-amber-300" : "text-slate-300/80 group-hover:text-amber-300"
                }`}
              >
                <PrayerPeriodIcon prayerKey={prayer.key} className="w-4 h-4" />
              </div>
              <span
                className={`text-[11px] sm:text-xs font-bold transition-colors leading-tight ${
                  isDone
                    ? "text-amber-300"
                    : "text-slate-200 group-hover:text-amber-200"
                }`}
              >
                {prayer.nameAr}
              </span>
            </button>
          );
        })}
      </div>

      {/* F3: Quick-access Post-Prayer Sunnah Azkar Bar */}
      <div className="mt-3 flex items-center justify-between gap-2 pt-2.5 border-t border-white/10">
        <span className="text-[11px] text-slate-400">
          {lastCompletedLabel
            ? `تقبّل الله ${lastCompletedLabel} — هل تود قراءة الأذكار المأثورة؟`
            : "السنّة عقب كل فريضة: الاستغفار والتسبيح وآية الكرسي"}
        </span>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(25);
            setAzkarDrawerOpen(true);
          }}
          className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all active:scale-95 ${
            lastCompletedLabel
              ? "bg-emerald-500/18 border-emerald-400/45 text-emerald-300 hover:bg-emerald-500/25"
              : "bg-amber-500/10 border-amber-500/25 text-amber-300 hover:bg-amber-500/18"
          }`}
        >
          <TasbeehIcon className="w-3.5 h-3.5" />
          <span>أذكار ما بعد الصلاة</span>
        </button>
      </div>

      {/* Completion Celebration Banner */}
      {allDone && (
        <div className="mt-3 p-2.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35 flex items-center justify-center gap-2 animate-fadeIn text-center shadow-inner">
          <p className="text-xs font-bold text-emerald-300">
            ما شاء الله! أتممت صلوات اليوم الخمس — تقبّل الله طاعتكم وثبّت قلوبكم 🤲
          </p>
        </div>
      )}

      <PostPrayerAzkarDrawer
        isOpen={azkarDrawerOpen}
        prayerLabel={lastCompletedLabel}
        onClose={() => setAzkarDrawerOpen(false)}
      />
    </div>
  );
}
