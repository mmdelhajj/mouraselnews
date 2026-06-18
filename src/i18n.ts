export type Lang = 'ar' | 'en';

const dict = {
  ar: {
    'app.name': 'مراسل نيوز',
    'nav.home': 'الرئيسية',
    'nav.categories': 'الأقسام',
    'nav.saved': 'المحفوظات',
    'nav.search': 'البحث',
    'nav.about': 'حول التطبيق',
    'nav.category': 'القسم',
    'home.latest': 'آخر الأخبار',
    'breaking': 'عاجل',
    'featured.top': 'الأبرز',
    'article.share': 'مشاركة',
    'article.fontSize': 'حجم الخط',
    'related.title': 'مقالات ذات صلة',
    'comments.title': 'التعليقات',
    'comments.name': 'الاسم',
    'comments.write': 'اكتب تعليقاً...',
    'comments.send': 'إرسال',
    'comments.empty': 'كن أول من يعلّق',
    'comments.pending': 'شكراً! تعليقك قيد المراجعة قبل النشر.',
    'comments.posted': 'تم نشر تعليقك.',
    'comments.error': 'تعذّر إرسال التعليق.',
    'search.placeholder': 'ابحث في الأخبار...',
    'states.error': 'تعذّر تحميل المحتوى',
    'states.retry': 'إعادة المحاولة',
    'states.noResults': 'لا نتائج مطابقة',
    'states.noCategoryPosts': 'لا توجد أخبار في هذا القسم',
    'states.noSaved': 'لا مقالات محفوظة بعد — احفظ مقالاً لقراءته لاحقاً',
    'about.visitSite': 'زيارة الموقع',
    'about.privacy': 'سياسة الخصوصية',
    'about.shareApp': 'مشاركة التطبيق',
    'about.darkMode': 'الوضع الليلي',
    'about.language': 'اللغة',
    'about.version': 'الإصدار',
    'about.copyright': '© 2026 مراسل نيوز — جميع الحقوق محفوظة',
    'about.shareMsg': 'حمّل تطبيق مراسل نيوز',
    'about.restart': 'أعد فتح التطبيق لتطبيق اتجاه اللغة.',
    'time.now': 'الآن',
    'time.min': 'منذ {n} دقيقة',
    'time.hour': 'منذ {n} ساعة',
    'time.day': 'منذ {n} يوم',
    'time.month': 'منذ {n} شهر',
    'time.year': 'منذ {n} سنة',
  },
  en: {
    'app.name': 'Mourasel News',
    'nav.home': 'Home',
    'nav.categories': 'Categories',
    'nav.saved': 'Saved',
    'nav.search': 'Search',
    'nav.about': 'About',
    'nav.category': 'Category',
    'home.latest': 'Latest News',
    'breaking': 'Breaking',
    'featured.top': 'Top Story',
    'article.share': 'Share',
    'article.fontSize': 'Text size',
    'related.title': 'Related articles',
    'comments.title': 'Comments',
    'comments.name': 'Name',
    'comments.write': 'Write a comment...',
    'comments.send': 'Send',
    'comments.empty': 'Be the first to comment',
    'comments.pending': 'Thanks! Your comment is pending review.',
    'comments.posted': 'Your comment was posted.',
    'comments.error': "Couldn't send the comment.",
    'search.placeholder': 'Search news...',
    'states.error': "Couldn't load content",
    'states.retry': 'Retry',
    'states.noResults': 'No matching results',
    'states.noCategoryPosts': 'No news in this category',
    'states.noSaved': 'No saved articles yet — save one to read later',
    'about.visitSite': 'Visit website',
    'about.privacy': 'Privacy Policy',
    'about.shareApp': 'Share app',
    'about.darkMode': 'Dark mode',
    'about.language': 'Language',
    'about.version': 'Version',
    'about.copyright': '© 2026 Mourasel News — All rights reserved',
    'about.shareMsg': 'Get the Mourasel News app',
    'about.restart': 'Reopen the app to apply the language direction.',
    'time.now': 'just now',
    'time.min': '{n} min ago',
    'time.hour': '{n} h ago',
    'time.day': '{n} d ago',
    'time.month': '{n} mo ago',
    'time.year': '{n} y ago',
  },
} as const;

export type TKey = keyof (typeof dict)['ar'];

export function tr(lang: Lang, key: TKey, n?: number): string {
  const table = dict[lang] as Record<string, string>;
  const s = table[key] ?? (dict.ar as Record<string, string>)[key] ?? key;
  return n === undefined ? s : s.replace('{n}', String(n));
}

// Language-aware relative time.
export function timeAgo(dateStr: string | null | undefined, lang: Lang): string {
  if (!dateStr) return '';
  const d = new Date(dateStr.replace(' ', 'T'));
  const sec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (isNaN(sec)) return '';
  if (sec < 60) return tr(lang, 'time.now');
  const min = Math.floor(sec / 60);
  if (min < 60) return tr(lang, 'time.min', min);
  const hr = Math.floor(min / 60);
  if (hr < 24) return tr(lang, 'time.hour', hr);
  const day = Math.floor(hr / 24);
  if (day < 30) return tr(lang, 'time.day', day);
  const mon = Math.floor(day / 30);
  if (mon < 12) return tr(lang, 'time.month', mon);
  return tr(lang, 'time.year', Math.floor(mon / 12));
}
