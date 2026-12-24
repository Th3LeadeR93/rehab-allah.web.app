export interface ChangelogHighlight {
  id: string;
  icon: string;
  title: string;
  description: string;
}

export const APP_RELEASE_INFO = {
  version: "1.5.10",
  versionCode: 34,
  sizeText: "23.9 ميجابايت",
  apkUrl: "https://github.com/Th3LeadeR93/rehab-allah.web.app/releases/download/v1.5.10/rehab-allah-v1.5.10.apk",
  apkFileName: "rehab-allah-v1.5.10.apk",
  releaseTitle: "سجل ميزات وتحديثات الإصدار 1.5.10",
  highlights: [
    {
      id: "daily_audio_dua",
      icon: "🤲",
      title: "الدعاء الصوتي اليومي المبارك",
      description: "يُذاع تلقائياً مرتين يومياً في منتصف ما بين المغرب والعشاء وقبل أذان الفجر بساعة، مع مراعاة المكالمات الحقيقية ووضع المسجد وخيار التفعيل والتجربة السريعة.",
    },
    {
      id: "call_aware_audio_v2",
      icon: "📞",
      title: "صمت ذكي للمكالمات فقط دون تأثر بالإشعارات",
      description: "إصلاح جذري يمنع كتم الأذان أو الأذكار عند وصول إشعار عادي، ويحصر الكتم في المكالمات الحقيقية فقط مع استكمال الصوت من نفس الثانية فور انتهاء المكالمة.",
    },
    {
      id: "azkar_dedup_friday",
      icon: "🔔",
      title: "منع تكرار الأذكار وتوحيد أذكار الجمعة",
      description: "ضمان عدم تكرار الأذكار الصوتية بفارق دقائق عند تأخر Doze مع توحيد أذكار يوم الجمعة، وإيقاف التلاوة والإذاعة مؤقتاً أثناء الأذان والأذكار.",
    },
    {
      id: "silent_countdown_widget",
      icon: "🕌",
      title: "إشعار عد تنازلي صامت مفتوح افتراضياً بأزرار واضحة + تحديث الويدجت",
      description: "تحويل إشعار العد التنازلي لقناة صامتة (IMPORTANCE_LOW) بأزرار متساوية غير مقصوصة وعرض حالة وضع المسجد مع زر إلغاء الصمت، وتحديث الويدجت تلقائياً لحظة كل صلاة.",
    },
    {
      id: "unified_muezzins_fajr_cache",
      icon: "🎙️",
      title: "توحيد المؤذنين السبعة وكاش منفصل لأذان الفجر",
      description: "مزامنة فورية لقائمة المؤذنين السبعة بين التطبيق والموقع مع حفظ ملف أذان الفجر أوفلاين بشكل مستقل.",
    },
    {
      id: "qibla_wakelock_polish",
      icon: "🧭",
      title: "تحسينات بوصلة القبلة والشاشة المضيئة والأذكار",
      description: "دعم الشمال الحقيقي في بوصلة القبلة، إبقاء الشاشة مضيئة على مستوى التطبيق، فصل كشف النوم الذكي، وتصحيح عدّاد أذكار ما بعد الصلاة.",
    },
  ] as ChangelogHighlight[],
};
