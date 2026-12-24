interface IconProps {
  className?: string;
}

/**
 * Custom Duotone Islamic SVG Icon Pack (V4)
 * Harmonized luxury Gold & Emerald vector iconography replacing inconsistent OS emojis.
 */

export function FajrIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M17.5 14.5A6.5 6.5 0 0 1 9.5 6.5a6.5 6.5 0 1 0 8 8Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 5l.6 1.4L19 7l-1.4.6L17 9l-.6-1.4L15 7l1.4-.6L17 5Z"
        fill="currentColor"
      />
      <path
        d="M4 19h16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
    </svg>
  );
}

export function ShuruqIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 4v2.5M6.3 7.3l1.8 1.8M17.7 7.3l-1.8 1.8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M7 16a5 5 0 0 1 10 0"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M3 16h18M6 19.5h12"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.7"
      />
    </svg>
  );
}

export function DhuhrIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="4.2"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M12 2.5v2.3M12 19.2v2.3M2.5 12h2.3M19.2 12h2.3M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AsrIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle
        cx="13.5"
        cy="9.5"
        r="3.5"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M13.5 3.5v1.4M18.3 5.7l-1 1M19.5 9.5h-1.4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M6.5 18.5h9a3.2 3.2 0 0 0 .4-6.38 4.4 4.4 0 0 0-8.44-1.08A3.3 3.3 0 0 0 6.5 18.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MaghribIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7 15a5 5 0 0 1 10 0"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M3 15h18M5.5 18.5h13"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
      <path
        d="M12 4.5v4m0 0-2-2m2 2 2-2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IshaIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10Z"
        fill="currentColor"
        fillOpacity="0.24"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17.5" cy="6.5" r="1.1" fill="currentColor" />
      <circle cx="14.5" cy="9.5" r="0.8" fill="currentColor" fillOpacity="0.75" />
    </svg>
  );
}

export function PrayerPeriodIcon({
  prayerKey,
  className = "w-5 h-5",
}: {
  prayerKey: string;
  className?: string;
}) {
  const k = prayerKey.toLowerCase();
  if (k === "fajr") return <FajrIcon className={className} />;
  if (k === "sunrise" || k === "shuruq") return <ShuruqIcon className={className} />;
  if (k === "dhuhr") return <DhuhrIcon className={className} />;
  if (k === "asr") return <AsrIcon className={className} />;
  if (k === "maghrib") return <MaghribIcon className={className} />;
  return <IshaIcon className={className} />;
}

export function MosqueDomedIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3c-.3.9-.85 1.45-.85 2.2 0 .55.35.95.85 1.3.5-.35.85-.75.85-1.3 0-.75-.55-1.3-.85-2.2Z"
        fill="currentColor"
      />
      <path
        d="M7 12.2C7 9.1 9.2 6.8 12 6.8s5 2.3 5 5.4V20H7v-7.8Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M10 20v-3.2a2 2 0 1 1 4 0V20"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M4 10.5V20M20 10.5V20M2.5 20h19"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TasbeehIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="5" r="2" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.2" cy="7.5" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="19" cy="13" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="15.5" cy="17.5" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8.5" cy="17.5" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="5" cy="13" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="6.8" cy="7.5" r="1.8" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 18.5v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function CrescentLanternIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2.5v2M9.5 5.5h5l1.5 3.5-1.2 8.2a1.5 1.5 0 0 1-1.5 1.3h-2.6a1.5 1.5 0 0 1-1.5-1.3L8 9l1.5-3.5Z" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M9 21h6M12 18.5V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </svg>
  );
}

export function KaabaIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5 4.5 7.5v9L12 20.5l7.5-4v-9L12 3.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 10.5 12 14.2l7.5-3.7M12 14.2v6.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MushafOpenIcon({ className = "w-5 h-5" }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 6.5C10 5 6.8 4.8 4 5.8v12.5c2.8-1 6-.8 8 .7m0-12.5c2-1.5 5.2-1.7 8-.7v12.5c-2.8-1-6-.8-8 .7m0-12.5V19"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
