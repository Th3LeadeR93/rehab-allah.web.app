import { useEffect, useRef, useState } from "react";
import { X, RotateCcw, Check } from "lucide-react";
import { triggerHaptic } from "../utils/haptics";
import { TasbeehIcon } from "./IslamicIcons";

interface PostPrayerZikr {
  id: string;
  title: string;
  text: string;
  target: number;
  virtue: string;
}

const POST_PRAYER_AZKAR: PostPrayerZikr[] = [
  {
    id: "istighfar",
    title: "الاستغفار عقب السلام",
    text: "أَسْتَغْفِرُ اللَّهَ (ثلاثاً)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
    target: 3,
    virtue: "كان رسول الله ﷺ إذا انصرف من صلاته استغفر ثلاثاً وقال هذا الذكر",
  },
  {
    id: "tahlil",
    title: "ذكر التوحيد بعد الصلاة",
    text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
    target: 1,
    virtue: "متفق عليه",
  },
  {
    id: "subhanallah",
    title: "التسبيح",
    text: "سُبْحَانَ اللَّهِ",
    target: 33,
    virtue: "غُفرت خطاياه وإن كانت مثل زبد البحر",
  },
  {
    id: "alhamdulillah",
    title: "التحميد",
    text: "الْحَمْدُ لِلَّهِ",
    target: 33,
    virtue: "تملأ الميزان",
  },
  {
    id: "allahuakbar",
    title: "التكبير",
    text: "اللَّهُ أَكْبَرُ",
    target: 33,
    virtue: "من الباقيات الصالحات",
  },
  {
    id: "tamam",
    title: "تمام المائة",
    text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    target: 1,
    virtue: "تمام المائة عقب التسبيح والتحميد والتكبير",
  },
  {
    id: "kursi",
    title: "آية الكرسي",
    text: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
    target: 1,
    virtue: "من قرأها دبر كل صلاة مكتوبة لم يمنعه من دخول الجنة إلا الموت",
  },
  {
    id: "muawwidhat",
    title: "المعوذات",
    text: "قراءة سورة الإخلاص، وسورة الفلق، وسورة الناس (مرة واحدة بعد كل صلاة، وثلاثاً بعد الفجر والمغرب)",
    target: 1,
    virtue: "أمر النبي ﷺ بقراءتهن دبر كل صلاة",
  },
];

/**
 * PostPrayerAzkarDrawer (F3)
 * Interactive tactile post-prayer Sunnah Azkar flow with haptic counter and auto-advance.
 */
export default function PostPrayerAzkarDrawer({
  isOpen,
  prayerLabel,
  onClose,
}: {
  isOpen: boolean;
  prayerLabel?: string;
  onClose: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPrayerLabelRef = useRef<string | undefined>(prayerLabel);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  // Reset state when switching to a different prayer or reopening after full completion (Fix #13)
  useEffect(() => {
    if (!isOpen) {
      clearAdvanceTimer();
      return;
    }
    const labelChanged = lastPrayerLabelRef.current !== prayerLabel;
    lastPrayerLabelRef.current = prayerLabel;

    if (labelChanged) {
      clearAdvanceTimer();
      setCounts({});
      setStepIndex(0);
      return;
    }

    setCounts((prev) => {
      const doneAll = POST_PRAYER_AZKAR.every((z) => (prev[z.id] ?? 0) >= z.target);
      if (doneAll) {
        clearAdvanceTimer();
        setStepIndex(0);
        return {};
      }
      return prev;
    });
  }, [isOpen, prayerLabel]);

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  if (!isOpen) return null;

  const activeZikr = POST_PRAYER_AZKAR[stepIndex] ?? POST_PRAYER_AZKAR[0];
  const currentCount = counts[activeZikr.id] ?? 0;
  const isStepDone = currentCount >= activeZikr.target;
  const completedSteps = POST_PRAYER_AZKAR.filter(
    (z) => (counts[z.id] ?? 0) >= z.target
  ).length;
  const allCompleted = completedSteps === POST_PRAYER_AZKAR.length;

  const handleTap = () => {
    if (isStepDone) {
      // Cancel any pending auto-advance so a rapid tap never double-skips a step
      clearAdvanceTimer();
      if (stepIndex < POST_PRAYER_AZKAR.length - 1) {
        setStepIndex((i) => Math.min(POST_PRAYER_AZKAR.length - 1, i + 1));
      }
      return;
    }

    const next = currentCount + 1;
    triggerHaptic(next >= activeZikr.target ? 55 : 25);
    setCounts((prev) => ({ ...prev, [activeZikr.id]: next }));

    if (next >= activeZikr.target && stepIndex < POST_PRAYER_AZKAR.length - 1) {
      clearAdvanceTimer();
      const targetNextStep = Math.min(POST_PRAYER_AZKAR.length - 1, stepIndex + 1);
      advanceTimerRef.current = setTimeout(() => {
        advanceTimerRef.current = null;
        setStepIndex(targetNextStep);
      }, 320);
    }
  };

  const handleReset = () => {
    clearAdvanceTimer();
    setCounts({});
    setStepIndex(0);
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="أذكار ما بعد الصلاة"
      dir="rtl"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl rehab-glass-card border-amber-500/35 p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
              <TasbeehIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-amber-400 font-amiri">
                أذكار ما بعد الصلاة {prayerLabel ? `• ${prayerLabel}` : ""}
              </h3>
              <p className="text-[11px] text-slate-400">
                أُنجز {completedSteps} من {POST_PRAYER_AZKAR.length} أذكار
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              title="إعادة البدء"
              className="p-2 rounded-xl text-slate-400 hover:text-amber-300 hover:bg-white/5 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Step pills */}
        <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
          {POST_PRAYER_AZKAR.map((item, idx) => {
            const done = (counts[item.id] ?? 0) >= item.target;
            const active = idx === stepIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  clearAdvanceTimer();
                  setStepIndex(idx);
                }}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-amiri border transition-all flex items-center gap-1 ${
                  active
                    ? "bg-amber-500/20 border-amber-400 text-amber-300 font-bold"
                    : done
                      ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300"
                      : "bg-slate-900/60 border-white/10 text-slate-400"
                }`}
              >
                {done && <Check className="w-3 h-3" />}
                <span>{item.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Zikr Content */}
        <div className="rounded-2xl bg-slate-900/70 border border-amber-500/20 p-4 sm:p-5 text-center space-y-3">
          <p className="text-base sm:text-lg text-slate-100 font-scheherazade leading-loose">
            {activeZikr.text}
          </p>
          <p className="text-[11px] text-amber-300/80 font-amiri">
            {activeZikr.virtue}
          </p>
        </div>

        {/* Interactive Counter Button */}
        <div className="flex flex-col items-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleTap}
            className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all active:scale-95 select-none ${
              isStepDone
                ? "border-emerald-400 bg-emerald-500/15 text-emerald-300 shadow-[0_0_28px_rgba(16,185,129,0.28)]"
                : "border-amber-400/70 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15 shadow-[0_0_24px_rgba(212,175,55,0.22)]"
            }`}
          >
            <span className="text-3xl font-extrabold font-mono rehab-tabular">
              {currentCount}
            </span>
            <span className="text-xs font-amiri text-slate-300 mt-0.5">
              من {activeZikr.target}
            </span>
          </button>

          {allCompleted ? (
            <div className="w-full p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-center">
              <p className="text-xs sm:text-sm font-bold text-emerald-300 font-amiri">
                تقبّل الله طاعتكم، أتممتم أذكار ما بعد الصلاة بنجاح 🤲
              </p>
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 font-amiri">
              اضغط على الدائرة للتسبيح (ينتقل تلقائياً للذكر التالي عند الاكتمال)
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
