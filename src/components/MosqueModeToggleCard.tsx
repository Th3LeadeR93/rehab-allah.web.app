import { useEffect, useState } from "react";
import { MosqueDomedIcon } from "./IslamicIcons";
import { triggerHaptic } from "../utils/haptics";

const STORAGE_KEY = "rehab_mosque_mode_until_ms";

function readInitialRemainingSeconds(): number {
  try {
    const bridge = (window as any).AndroidBridge;
    if (bridge?.getMosqueModeRemainingSeconds) {
      const sec = Number(bridge.getMosqueModeRemainingSeconds());
      if (!isNaN(sec) && sec >= 0) return sec;
    }
  } catch {
    // fallback to localStorage
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const untilMs = parseInt(raw, 10);
      const diff = Math.ceil((untilMs - Date.now()) / 1000);
      if (diff > 0) return diff;
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return 0;
}

function formatRemainingMMSS(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface MosqueModeToggleCardProps {
  compact?: boolean;
}

export default function MosqueModeToggleCard({ compact = false }: MosqueModeToggleCardProps) {
  const [remainingSec, setRemainingSec] = useState<number>(readInitialRemainingSeconds);

  useEffect(() => {
    setRemainingSec(readInitialRemainingSeconds());

    const handleNativeEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean; remainingSeconds?: number }>).detail;
      if (detail && typeof detail.remainingSeconds === "number") {
        setRemainingSec(Math.max(0, detail.remainingSeconds));
      } else {
        setRemainingSec(readInitialRemainingSeconds());
      }
    };

    const handleResume = () => {
      setRemainingSec(readInitialRemainingSeconds());
    };

    window.addEventListener("rehab-mosque-mode-changed", handleNativeEvent);
    window.addEventListener("rehab-app-resumed", handleResume);
    return () => {
      window.removeEventListener("rehab-mosque-mode-changed", handleNativeEvent);
      window.removeEventListener("rehab-app-resumed", handleResume);
    };
  }, []);

  useEffect(() => {
    if (remainingSec <= 0) return;
    const timer = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          try {
            localStorage.removeItem(STORAGE_KEY);
          } catch {}
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSec > 0]);

  const isActive = remainingSec > 0;

  const toggleMosqueMode = (minutes = 30) => {
    triggerHaptic(30);
    if (isActive) {
      setRemainingSec(0);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      try {
        (window as any).AndroidBridge?.cancelMosqueMode?.();
      } catch {}
    } else {
      const secs = minutes * 60;
      setRemainingSec(secs);
      try {
        localStorage.setItem(STORAGE_KEY, String(Date.now() + secs * 1000));
      } catch {}
      try {
        const nativeSec = (window as any).AndroidBridge?.setMosqueModeMinutes?.(minutes);
        if (typeof nativeSec === "number" && nativeSec > 0) {
          setRemainingSec(nativeSec);
        }
      } catch {}
    }
  };

  return (
    <div
      className={`rounded-2xl border transition-all duration-300 ${
        compact ? "p-4" : "p-5 md:p-6"
      } ${
        isActive
          ? "bg-emerald-950/35 border-emerald-500/45 shadow-lg shadow-emerald-900/15"
          : "rehab-glass-card"
      }`}
      dir="rtl"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isActive
                ? "bg-emerald-500/20 border-emerald-400/40"
                : "bg-amber-500/10 border-amber-500/25"
            }`}
          >
            <MosqueDomedIcon className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm md:text-base font-bold text-amber-400 font-amiri">
                وضع المسجد (صمت 30 دقيقة)
              </h3>
              {isActive && (
                <span
                  className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 rehab-tabular"
                  dir="ltr"
                >
                  {formatRemainingMMSS(remainingSec)}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
              {isActive
                ? "جميع التنبيهات الصوتية مكتومة مؤقتاً خشوعاً في المسجد وستعود تلقائياً عند انتهاء المؤقت."
                : "يكتم صوت الأذان والأذكار مؤقتاً لمدة 30 دقيقة داخل المسجد ويعود الصوت تلقائياً بعدها."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => toggleMosqueMode(30)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold font-amiri shrink-0 transition-all active:scale-95 border ${
            isActive
              ? "bg-emerald-500 text-slate-950 border-emerald-400 hover:bg-emerald-400"
              : "bg-amber-500/12 text-amber-300 border-amber-500/35 hover:bg-amber-500/22"
          }`}
        >
          {isActive ? "إنهاء الصمت" : "تفعيل 30 د"}
        </button>
      </div>
    </div>
  );
}
