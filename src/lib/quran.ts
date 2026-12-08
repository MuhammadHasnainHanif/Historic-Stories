/**
 * Build-time access to the Qur'an text and translations from the `quran-json` package
 * (Uthmani text from quranenc.com; translations from tanzil.net:
 * English — Saheeh International, Urdu — Abul A'la Maududi).
 *
 * Story files only store references such as "28:7" or "26:61-62"; the exact text is
 * always taken from this data, never typed by hand.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import type { Locale } from '../i18n/ui';

interface Verse { id: number; text: string; translation?: string }
interface Chapter { id: number; name: string; transliteration: string; translation?: string; verses: Verse[] }

const require = createRequire(import.meta.url);
const cache = new Map<string, Chapter[]>();

function load(file: string): Chapter[] {
  let data = cache.get(file);
  if (!data) {
    data = JSON.parse(readFileSync(require.resolve(`quran-json/dist/${file}`), 'utf8')) as Chapter[];
    cache.set(file, data);
  }
  return data;
}

export const translationCredit: Record<Locale, string> = {
  en: 'Translation: Saheeh International',
  ur: 'ترجمہ: سید ابوالاعلیٰ مودودی',
  ar: '',
};

export interface Ayah {
  ref: string;
  surah: number;
  from: number;
  to: number;
  surahName: string; // Arabic
  surahTranslit: string;
  arabic: string;
  translation: string | null;
}

export function parseRef(ref: string): { surah: number; from: number; to: number } {
  const m = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(ref.trim());
  if (!m) throw new Error(`Invalid ayah reference "${ref}" (expected "28:7" or "26:61-62")`);
  const surah = Number(m[1]);
  const from = Number(m[2]);
  const to = m[3] ? Number(m[3]) : from;
  if (surah < 1 || surah > 114 || to < from) throw new Error(`Invalid ayah reference "${ref}"`);
  return { surah, from, to };
}

const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

export function getAyah(ref: string, locale: Locale): Ayah {
  const { surah, from, to } = parseRef(ref);
  const chapter = load(locale === 'ar' ? 'quran.json' : `quran_${locale}.json`)[surah - 1];
  if (!chapter || to > chapter.verses.length) throw new Error(`Ayah reference out of range: ${ref}`);
  const verses = chapter.verses.slice(from - 1, to);
  const transliteration = load('quran_en.json')[surah - 1].transliteration;
  return {
    ref,
    surah,
    from,
    to,
    surahName: chapter.name,
    surahTranslit: transliteration,
    arabic: verses.map((v) => `${v.text} ﴿${arabicDigits(v.id)}﴾`).join(' '),
    translation: locale === 'ar' ? null : verses.map((v) => v.translation ?? '').join(' '),
  };
}
