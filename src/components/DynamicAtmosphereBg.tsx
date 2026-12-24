import { useEffect, useMemo, useState } from "react";
import { usePrayerStore } from "../store/usePrayerStore";
import { useSettingsStore } from "../store/useSettingsStore";

export type PrayerAtmosphere = "fajr" | "shuruq" | "dhuhr" | "asr" | "maghrib" | "isha";

function toMinutes(timeStr?: string | null, fallbackMin: number = 0): number {
  if (!timeStr) return fallbackMin;
  const clean = timeStr.replace(/\s*\(.*\)/, "").trim();
  const [hStr, mStr] = clean.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (isNaN(h) || isNaN(m)) return fallbackMin;
  return h * 60 + m;
}

export function resolveCurrentAtmosphere(
  prayerTimes: { fajr: string; dhuhr: string; asr: string; maghrib: string; isha: string } | null,
  sunrise: string | null,
  now: Date
): PrayerAtmosphere {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const fajr = toMinutes(prayerTimes?.fajr, 4 * 60 + 30);
  const shuruq = toMinutes(sunrise, 6 * 60);
  const dhuhr = toMinutes(prayerTimes?.dhuhr, 12 * 60 + 15);
  const asr = toMinutes(prayerTimes?.asr, 15 * 60 + 30);
  const maghrib = toMinutes(prayerTimes?.maghrib, 18 * 60 + 15);
  const isha = toMinutes(prayerTimes?.isha, 19 * 60 + 45);

  if (nowMin >= fajr && nowMin < shuruq) return "fajr";
  if (nowMin >= shuruq && nowMin < dhuhr) return "shuruq";
  if (nowMin >= dhuhr && nowMin < asr) return "dhuhr";
  if (nowMin >= asr && nowMin < maghrib) return "asr";
  if (nowMin >= maghrib && nowMin < isha) return "maghrib";
  return "isha";
}

const ATMOSPHERE_GRADIENTS: Record<PrayerAtmosphere, { top: string; accent: string; showStars: boolean }> = {
  fajr: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(99, 102, 241, 0.18), rgba(212, 175, 55, 0.08) 45%, transparent 75%)",
    accent: "radial-gradient(circle at 82% 28%, rgba(245, 196, 81, 0.09), transparent 55%)",
    showStars: true,
  },
  shuruq: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(245, 158, 11, 0.16), rgba(16, 185, 129, 0.07) 50%, transparent 75%)",
    accent: "radial-gradient(circle at 20% 25%, rgba(251, 191, 36, 0.09), transparent 55%)",
    showStars: false,
  },
  dhuhr: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(16, 185, 129, 0.15), rgba(212, 175, 55, 0.07) 50%, transparent 75%)",
    accent: "radial-gradient(circle at 80% 30%, rgba(20, 184, 166, 0.08), transparent 55%)",
    showStars: false,
  },
  asr: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(217, 119, 6, 0.16), rgba(16, 185, 129, 0.06) 50%, transparent 75%)",
    accent: "radial-gradient(circle at 22% 35%, rgba(245, 158, 11, 0.10), transparent 55%)",
    showStars: false,
  },
  maghrib: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(234, 88, 12, 0.17), rgba(168, 85, 247, 0.09) 48%, transparent 76%)",
    accent: "radial-gradient(circle at 78% 22%, rgba(212, 175, 55, 0.11), transparent 55%)",
    showStars: true,
  },
  isha: {
    top: "radial-gradient(ellipse 85% 55% at 50% -10%, rgba(15, 118, 110, 0.16), rgba(30, 58, 138, 0.11) 48%, transparent 76%)",
    accent: "radial-gradient(circle at 18% 28%, rgba(212, 175, 55, 0.08), transparent 55%)",
    showStars: true,
  },
};

/**
 * DynamicAtmosphereBg (V3)
 * GPU-friendly spiritual ambient layer adapting subtly to the active prayer period,
 * accompanied by a delicate 3.5% Islamic geometric 8-point star SVG watermark.
 */
export default function DynamicAtmosphereBg() {
  const prayerTimes = usePrayerStore((s) => s.prayerTimes);
  const sunrise = usePrayerStore((s) => s.sunrise);
  const theme = useSettingsStore((s) => s.theme);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const atmosphere = useMemo(
    () => resolveCurrentAtmosphere(prayerTimes, sunrise, now),
    [prayerTimes, sunrise, now]
  );

  const preset = ATMOSPHERE_GRADIENTS[atmosphere];

  if (theme === "light") {
    return (
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
        <div
          className="absolute inset-0 transition-opacity duration-1000"
          style={{
            background:
              "radial-gradient(ellipse 80% 45% at 50% 0%, rgba(212, 175, 55, 0.11), transparent 70%)",
          }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {/* Dynamic prayer-time radial aura */}
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: preset.top,
          opacity: theme === "night" ? 0.55 : 1,
        }}
      />
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{
          background: preset.accent,
          opacity: theme === "night" ? 0.45 : 1,
        }}
      />

      {/* Subtle Islamic geometric arabesque SVG watermark (3.5% opacity) */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.035]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="rehab-islamic-star-pattern"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M48 8 L58 38 L88 48 L58 58 L48 88 L38 58 L8 48 L38 38 Z"
              fill="none"
              stroke="#D4AF37"
              strokeWidth="0.9"
            />
            <rect
              x="28"
              y="28"
              width="40"
              height="40"
              transform="rotate(45 48 48)"
              fill="none"
              stroke="#10B981"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#rehab-islamic-star-pattern)" />
      </svg>

      {/* Delicate night stars during Isha / Fajr / Maghrib */}
      {preset.showStars && (
        <svg className="absolute top-0 inset-x-0 w-full h-72 opacity-40" viewBox="0 0 400 180" fill="none">
          <circle cx="42" cy="34" r="1.2" fill="#F5D77F" />
          <circle cx="118" cy="22" r="0.9" fill="#E2E8F0" />
          <circle cx="196" cy="48" r="1.1" fill="#F5D77F" />
          <circle cx="274" cy="28" r="1.3" fill="#F5D77F" />
          <circle cx="342" cy="54" r="0.9" fill="#E2E8F0" />
          <circle cx="88" cy="92" r="0.8" fill="#F5D77F" />
          <circle cx="310" cy="96" r="1" fill="#F5D77F" />
        </svg>
      )}
    </div>
  );
}
