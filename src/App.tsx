import { useEffect, useRef, lazy, Suspense } from "react";
import { Capacitor } from "@capacitor/core";
import { useAppStore } from "./store/useAppStore";
import { usePrayerStore } from "./store/usePrayerStore";
import { useSettingsStore } from "./store/useSettingsStore";
import { useAudioEngine } from "./hooks/useAudio";
import Header from "./components/Header";
import HomePage from "./components/HomePage";
import MiniPlayer from "./components/MiniPlayer";
import QueueDrawer from "./components/QueueDrawer";
import ReciterDialog from "./components/ReciterDialog";
import ChatButton from "./components/ChatButton";
import ChatSidebar from "./components/ChatSidebar";
import UpdateBanner from "./components/UpdateBanner";
import DynamicAtmosphereBg from "./components/DynamicAtmosphereBg";

// Lazy-loaded secondary views for code splitting
const AzkarPage = lazy(() => import("./components/AzkarPage"));
const MushafPage = lazy(() => import("./components/MushafPage"));
const PrayerSettings = lazy(() => import("./components/PrayerSettings"));
const RamadanHub = lazy(() => import("./components/RamadanHub"));
const AppSettings = lazy(() => import("./components/AppSettings"));

function TabLoadingFallback() {
  return (
    <div className="flex flex-col items-center justify-center py-24">
      <div className="w-10 h-10 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
      <p className="text-slate-400 text-xs mt-3 font-amiri">جاري التحميل...</p>
    </div>
  );
}

// ✅ Single source of truth for the Android-exclusivity check.
const IS_ANDROID = Capacitor.getPlatform() === "android";

function AudioEngineInit() {
  useAudioEngine();
  return null;
}

/**
 * Theme class map — applied to the root container to cascade CSS variables
 * defined in index.css.
 */
const THEME_CLASSES: Record<string, string> = {
  dark: "theme-dark",
  light: "theme-light",
  night: "theme-night",
};

export default function App() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setReciters = useAppStore((s) => s.setReciters);
  const setRecitersLoading = useAppStore((s) => s.setRecitersLoading);
  const showMiniPlayer = useAppStore((s) => s.showMiniPlayer);
  const queue = useAppStore((s) => s.queue);

  const initPrayerFeatures = usePrayerStore((s) => s.initPrayerFeatures);
  const refreshPrayerTimes = usePrayerStore((s) => s.refreshPrayerTimes);

  const theme = useSettingsStore((s) => s.theme);
  const fontScale = useSettingsStore((s) => s.fontScale);
  const wakeLockEnabled = useSettingsStore((s) => s.wakeLockEnabled);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  // Global Wake Lock & Android FLAG_KEEP_SCREEN_ON management (Fix #6)
  useEffect(() => {
    try {
      (window as any).AndroidBridge?.setKeepScreenOn?.(wakeLockEnabled);
    } catch (_) {}

    if (typeof navigator === "undefined" || !("wakeLock" in navigator)) {
      return () => {
        try {
          (window as any).AndroidBridge?.setKeepScreenOn?.(false);
        } catch (_) {}
      };
    }

    let cancelled = false;
    async function acquireWakeLock() {
      if (cancelled) return;
      try {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        wakeLockRef.current.addEventListener("release", () => {
          wakeLockRef.current = null;
        });
      } catch {
        // Ignore wake lock failures (low battery / background tab)
      }
    }

    if (wakeLockEnabled) {
      acquireWakeLock();
      const handleVisibility = () => {
        if (document.visibilityState === "visible" && wakeLockEnabled) {
          acquireWakeLock();
        }
      };
      document.addEventListener("visibilitychange", handleVisibility);
      return () => {
        cancelled = true;
        document.removeEventListener("visibilitychange", handleVisibility);
        wakeLockRef.current?.release().catch(() => {});
        wakeLockRef.current = null;
      };
    } else {
      wakeLockRef.current?.release().catch(() => {});
      wakeLockRef.current = null;
    }
  }, [wakeLockEnabled]);

  // Sync activeTab with native Android bridge so Android always knows current location
  useEffect(() => {
    try {
      const bridge = (window as any).AndroidBridge || (window as any).AndroidAudioBridge;
      if (bridge && typeof bridge.onTabChanged === "function") {
        bridge.onTabChanged(activeTab);
      }
    } catch (_) {}
  }, [activeTab]);

  // Global Zero-Exit Hierarchical Back Handler callable by native Android system back & gestures
  useEffect(() => {
    (window as any).__rehab_handle_back_press = (): boolean => {
      // 1. Check Spiritual Assistant drawer
      try {
        const chatStore = (window as any).__rehab_chat_store?.getState?.();
        if (chatStore?.isSidebarOpen) {
          chatStore.closeSidebar();
          return true;
        }
      } catch (_) {}

      // 2. Check Reciter Dialog & Queue Drawer
      const appStore = useAppStore.getState();
      if (appStore.showReciterDialog) {
        appStore.closeReciterDialog();
        return true;
      }
      if (appStore.showQueue) {
        appStore.toggleQueue();
        return true;
      }

      // 3. Check page-level sub-view back handlers (Mushaf modals, Azkar tasbeeh/category)
      if (typeof (window as any).__rehab_mushaf_back_handler === "function") {
        if ((window as any).__rehab_mushaf_back_handler()) {
          return true;
        }
      }
      if (typeof (window as any).__rehab_azkar_back_handler === "function") {
        if ((window as any).__rehab_azkar_back_handler()) {
          return true;
        }
      }

      // 4. Check any generic modal dialog in the DOM
      const closeButtons = document.querySelectorAll(
        '[aria-label="Close"], [aria-label="إغلاق"], button.close, .modal-close, button:has(svg.lucide-x)'
      );
      for (let i = 0; i < closeButtons.length; i++) {
        const btn = closeButtons[i] as HTMLElement;
        if (btn.offsetParent !== null) {
          btn.click();
          return true;
        }
      }

      // 5. If user is in ANY sub-section or tab, smoothly navigate back to Home Page ("quran")
      if (appStore.activeTab !== "quran") {
        appStore.setActiveTab("quran");
        return true;
      }

      // 6. User is ALREADY on the Home Page -> ZERO-EXIT POLICY: do nothing!
      return false;
    };

    return () => {
      delete (window as any).__rehab_handle_back_press;
    };
  }, []);

  // Fast Navigation event listener from Native Android Notification Actions (e.g. Mushaf, Azkar)
  useEffect(() => {
    const handleNavigate = (e: Event) => {
      const customEvent = e as CustomEvent<string>;
      const dest = customEvent.detail?.toLowerCase();
      if (dest && ["quran", "azkar", "mushaf", "prayer", "ramadan", "settings"].includes(dest)) {
        setActiveTab(dest as any);
      }
    };
    window.addEventListener("rehab-navigate", handleNavigate);
    return () => window.removeEventListener("rehab-navigate", handleNavigate);
  }, [setActiveTab]);

  useEffect(() => {
    const RECITERS_CACHE_KEY = "rehab_cached_reciters_v1";
    let hydratedFromCache = false;

    // P4: Instant 0ms Stale-While-Revalidate hydration from localStorage for offline support
    try {
      const cached = localStorage.getItem(RECITERS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setReciters(parsed);
          hydratedFromCache = true;
        }
      }
    } catch (_) {}

    async function fetchReciters() {
      if (!hydratedFromCache) {
        setRecitersLoading(true);
      }
      try {
        const res = await fetch(
          "https://www.mp3quran.net/api/v3/reciters?language=ar"
        );
        const data = await res.json();
        if (data.reciters && Array.isArray(data.reciters)) {
          setReciters(data.reciters);
          try {
            localStorage.setItem(RECITERS_CACHE_KEY, JSON.stringify(data.reciters));
          } catch (_) {}
        }
      } catch (err) {
        if (!hydratedFromCache) {
          console.error("Failed to fetch reciters:", err);
        }
      } finally {
        setRecitersLoading(false);
      }
    }
    fetchReciters();
  }, [setReciters, setRecitersLoading]);

  // ✅ EXCLUSIVITY: only initialize the native prayer features on Android.
  // On web this effect body is skipped, so nothing native is ever touched.
  useEffect(() => {
    if (!IS_ANDROID) return;
    initPrayerFeatures();
  }, [initPrayerFeatures]);

  // ✅ APP RESUME AUTO-REFRESH (Android only):
  // Whenever the app becomes active (opened/resumed), silently recalculate the
  // day's prayer times and re-queue the native Athan alarms. This keeps alarms
  // accurate across day boundaries without any user action.
  useEffect(() => {
    if (!IS_ANDROID) return;

    let remove: (() => void) | undefined;

    // Dynamic import of @capacitor/app to avoid top-level import that could
    // throw on web if the plugin isn't registered.
    import("@capacitor/app")
      .then(({ App: CapacitorApp }) => {
        CapacitorApp.addListener("appStateChange", ({ isActive }) => {
          if (isActive) {
            refreshPrayerTimes();
          }
        }).then((handle) => {
          remove = () => handle.remove();
        });
      })
      .catch(() => {
        // Plugin not available — silently degrade
      });

    // Clean up the native listener on unmount.
    return () => {
      remove?.();
    };
  }, [refreshPrayerTimes]);

  // ✅ Apply font-scale CSS custom property on the root element.
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-scale",
      String(fontScale)
    );
  }, [fontScale]);

  const hasMiniPlayer = showMiniPlayer && queue.length > 0;

  // Determine background class based on theme
  const themeClass = THEME_CLASSES[theme] || "theme-dark";
  const bgClass =
    theme === "light"
      ? "bg-[#faf6ee] text-slate-900"
      : theme === "night"
        ? "bg-black text-slate-200"
        : "bg-[#070c14] text-white";

  return (
    <div className={`min-h-screen ${bgClass} ${themeClass}`} dir="rtl">
      <AudioEngineInit />
      <DynamicAtmosphereBg />

      {/* ✅ APK Update Banner (Android only — hook is inert on web) */}
      <UpdateBanner />

      <div className="relative z-10">
        <Header />

        <main
          className={`max-w-7xl mx-auto px-3 md:px-6 pt-4 md:pt-6 ${
            hasMiniPlayer ? "pb-44 md:pb-48" : "pb-8"
          }`}
        >
          <Suspense fallback={<TabLoadingFallback />}>
            {activeTab === "quran" && <HomePage />}
            {activeTab === "azkar" && <AzkarPage />}
            {activeTab === "mushaf" && <MushafPage />}

            {/* ✅ Ramadan Hub — Anticipation Mode / Active Worship Mode */}
            {activeTab === "ramadan" && <RamadanHub />}

            {/* ✅ Prayer dashboard — visible on ALL platforms.
                Athan notification controls inside are guarded by isAndroid. */}
            {activeTab === "prayer" && <PrayerSettings />}

            {/* ✅ App Settings — visible on ALL platforms. */}
            {activeTab === "settings" && <AppSettings />}
          </Suspense>
        </main>
      </div>

      <MiniPlayer />
      <QueueDrawer />
      <ReciterDialog />

      {/* AI Islamic Assistant Modal & Floating Trigger */}
      <ChatButton />
      <ChatSidebar />
    </div>
  );
}
