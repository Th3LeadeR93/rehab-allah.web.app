import { useMemo } from "react";
import { Flame, TrendingUp, Award } from "lucide-react";
import { usePrayerTrackerStore } from "../store/usePrayerTrackerStore";

/**
 * PrayerCommitmentStats (F2)
 * Weekly 7-day commitment chart, monthly consistency percentage,
 * current consecutive 5/5 streak, and gentle weakest-prayer insight.
 */
export default function PrayerCommitmentStats() {
  const history = usePrayerTrackerStore((s) => s.history);
  const completed = usePrayerTrackerStore((s) => s.completed);
  const getCurrentStreak = usePrayerTrackerStore((s) => s.getCurrentStreak);
  const getWeeklyStats = usePrayerTrackerStore((s) => s.getWeeklyStats);
  const getMonthlyStats = usePrayerTrackerStore((s) => s.getMonthlyStats);
  const getWeakestPrayer = usePrayerTrackerStore((s) => s.getWeakestPrayer);

  const streak = useMemo(() => getCurrentStreak(), [history, completed, getCurrentStreak]);
  const weekly = useMemo(() => getWeeklyStats(), [history, completed, getWeeklyStats]);
  const monthly = useMemo(() => getMonthlyStats(), [history, completed, getMonthlyStats]);
  const weakest = useMemo(() => getWeakestPrayer(), [history, completed, getWeakestPrayer]);

  return (
    <section className="rounded-2xl rehab-glass-card p-5 md:p-6 space-y-5 font-amiri" dir="rtl">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base md:text-lg font-bold text-amber-400">
            إحصائيات المحافظة على الصلوات
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 font-sans">
            متابعة التزامك الأسبوعي والشهري وسلسلة الأيام المكتملة
          </p>
        </div>

        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/12 border border-amber-500/30 text-amber-300">
          <Flame className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-bold font-mono rehab-tabular">{streak}</span>
          <span className="text-[11px]">يوم متواصل</span>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-xl rehab-glass-subtle p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-emerald-400 mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span className="text-[11px] font-sans">الأسبوع</span>
          </div>
          <p className="text-lg font-extrabold font-mono text-emerald-300 rehab-tabular">
            {weekly.averagePercent}%
          </p>
          <p className="text-[10px] text-slate-400">{weekly.totalPrayers} / 35 صلاة</p>
        </div>

        <div className="rounded-xl rehab-glass-subtle p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-amber-400 mb-1">
            <Award className="w-3.5 h-3.5" />
            <span className="text-[11px] font-sans">آخر 30 يوماً</span>
          </div>
          <p className="text-lg font-extrabold font-mono text-amber-300 rehab-tabular">
            {monthly.averagePercent}%
          </p>
          <p className="text-[10px] text-slate-400">{monthly.fullDays} أيام مكتملة</p>
        </div>

        <div className="rounded-xl rehab-glass-subtle p-3 text-center">
          <div className="flex items-center justify-center gap-1 text-amber-300 mb-1">
            <Flame className="w-3.5 h-3.5" />
            <span className="text-[11px] font-sans">إجمالي الشهر</span>
          </div>
          <p className="text-lg font-extrabold font-mono text-slate-100 rehab-tabular">
            {monthly.totalPrayers}
          </p>
          <p className="text-[10px] text-slate-400">فريضة مسجّلة</p>
        </div>
      </div>

      {/* 7-Day Visual Bar Chart */}
      <div className="pt-1">
        <p className="text-xs text-slate-300 mb-3">التزام الأيام السبعة الأخيرة</p>
        <div className="grid grid-cols-7 gap-2 items-end h-28 pt-2">
          {weekly.days.map((day) => {
            const barHeight = Math.max(10, day.percent);
            const isFull = day.count === 5;
            return (
              <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[10px] font-mono text-slate-400 rehab-tabular">
                  {day.count}/5
                </span>
                <div className="w-full max-w-[26px] h-16 rounded-lg bg-slate-800/70 border border-white/5 flex items-end overflow-hidden p-0.5">
                  <div
                    className={`w-full rounded-md transition-all duration-500 ${
                      isFull
                        ? "bg-gradient-to-t from-emerald-600 to-emerald-400"
                        : day.count > 0
                          ? "bg-gradient-to-t from-amber-600 to-amber-400"
                          : "bg-slate-700/40"
                    }`}
                    style={{ height: `${barHeight}%` }}
                  />
                </div>
                <span
                  className={`text-[10px] ${
                    day.isToday ? "text-amber-300 font-bold" : "text-slate-400"
                  }`}
                >
                  {day.isToday ? "اليوم" : day.dayLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gentle weakest prayer insight */}
      {weakest && (
        <div className="rounded-xl bg-amber-500/8 border border-amber-500/20 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-300">
            تذكير محبّ: أكثر فريضة تحتاج اهتماماً مؤخراً هي{" "}
            <strong className="text-amber-300">صلاة {weakest.nameAr}</strong> — أعانك الله على المحافظة عليها.
          </span>
        </div>
      )}
    </section>
  );
}
