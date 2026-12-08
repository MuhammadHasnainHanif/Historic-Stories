export const locales = ['en', 'ur', 'ar'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

export const localeMeta: Record<Locale, { name: string; dir: 'ltr' | 'rtl'; htmlLang: string }> = {
  en: { name: 'English', dir: 'ltr', htmlLang: 'en' },
  ur: { name: 'اردو', dir: 'rtl', htmlLang: 'ur' },
  ar: { name: 'العربية', dir: 'rtl', htmlLang: 'ar' },
};

/** Localised text: English is required, the others fall back to English. */
export type LText = { en: string; ur?: string; ar?: string };

export function lt(text: LText, locale: Locale): string {
  return text[locale] ?? text.en;
}

const strings = {
  siteName: { en: 'Historic Stories', ur: 'تاریخی کہانیاں', ar: 'حكايات التاريخ' },
  tagline: {
    en: 'History, told as stories you scroll through.',
    ur: 'تاریخ، ایسی کہانیوں میں جنہیں آپ اسکرول کرتے ہوئے پڑھیں۔',
    ar: 'التاريخ في حكايات مصوّرة تتصفّحها بالتمرير.',
  },
  prophetsTitle: { en: 'Stories of the Prophets', ur: 'قصص الانبیاء', ar: 'قصص الأنبياء' },
  prophetsSubtitle: {
    en: 'The 25 prophets named in the Qur’an — from Adam to Muhammad ﷺ',
    ur: 'قرآن میں مذکور ۲۵ انبیاء — آدمؑ سے محمد ﷺ تک',
    ar: 'الأنبياء الخمسة والعشرون المذكورون في القرآن — من آدم إلى محمد ﷺ',
  },
  orderNote: {
    en: 'Arranged in traditional order; exact dates are not known.',
    ur: 'روایتی ترتیب کے مطابق؛ صحیح تاریخیں معلوم نہیں۔',
    ar: 'مرتّبون وفق الترتيب المشهور؛ التواريخ الدقيقة غير معلومة.',
  },
  readStory: { en: 'Read the story', ur: 'کہانی پڑھیں', ar: 'اقرأ القصة' },
  comingSoon: { en: 'Coming soon', ur: 'جلد آرہا ہے', ar: 'قريبًا' },
  episodes: { en: 'Episodes', ur: 'اقساط', ar: 'الفصول' },
  scrollToBegin: { en: 'Scroll to begin', ur: 'شروع کرنے کے لیے اسکرول کریں', ar: 'مرّر للبدء' },
  chapter: { en: 'Chapter', ur: 'باب', ar: 'الفصل' },
  lessons: { en: 'Lessons from the story', ur: 'کہانی کے اسباق', ar: 'دروس من القصة' },
  sources: { en: 'Sources', ur: 'ماخذ', ar: 'المصادر' },
  previous: { en: 'Previous', ur: 'پچھلا', ar: 'السابق' },
  next: { en: 'Next', ur: 'اگلا', ar: 'التالي' },
  backToTimeline: { en: 'Timeline', ur: 'ٹائم لائن', ar: 'الخط الزمني' },
  share: { en: 'Share', ur: 'شیئر', ar: 'مشاركة' },
  sharePanel: { en: 'Share this panel', ur: 'یہ پینل شیئر کریں', ar: 'شارك هذه اللوحة' },
  shareStory: { en: 'Share this story', ur: 'یہ کہانی شیئر کریں', ar: 'شارك هذه القصة' },
  translationPending: {
    en: '',
    ur: 'اس کہانی کا اردو ترجمہ تیار ہو رہا ہے۔ فی الحال انگریزی متن دکھایا جا رہا ہے؛ قرآنی آیات کا ترجمہ اردو میں ہے۔',
    ar: 'الترجمة العربية لهذه القصة قيد الإعداد. يُعرض النص الإنجليزي مؤقتًا، والآيات بنصّها العربي.',
  },
  noDepiction: {
    en: 'Out of respect, prophets are never drawn. They are shown through light, their words and the world around them.',
    ur: 'احترام کے پیشِ نظر انبیاء کی تصویر کبھی نہیں بنائی جاتی؛ انہیں روشنی، ان کے کلام اور گرد و پیش کے مناظر سے دکھایا جاتا ہے۔',
    ar: 'احترامًا للأنبياء لا يُرسمون أبدًا، بل يُشار إليهم بالنور وبكلامهم وبالعالم من حولهم.',
  },
  quran: { en: 'Qur’an', ur: 'قرآن', ar: 'القرآن' },
  sectionProphets: { en: 'Prophets', ur: 'انبیاء', ar: 'الأنبياء' },
  sectionWars: { en: 'Wars', ur: 'جنگیں', ar: 'الحروب' },
  sectionPolitics: { en: 'Politics', ur: 'سیاست', ar: 'السياسة' },
  sectionEpidemics: { en: 'Epidemics', ur: 'وبائیں', ar: 'الأوبئة' },
  sectionDisasters: { en: 'Disasters', ur: 'آفات', ar: 'الكوارث' },
  dragHint: {
    en: 'Drag or scroll to explore · hover a dot',
    ur: 'دیکھنے کے لیے کھینچیں یا اسکرول کریں · کسی نقطے پر جائیں',
    ar: 'اسحب أو مرّر للاستكشاف · مرّر فوق نقطة',
  },
  copied: { en: 'Link copied', ur: 'لنک کاپی ہو گیا', ar: 'تم نسخ الرابط' },
} satisfies Record<string, LText>;

export type UIKey = keyof typeof strings;

export function t(locale: Locale, key: UIKey): string {
  return lt(strings[key], locale);
}

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}
