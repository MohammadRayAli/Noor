import { apiDateString, parsePrayerTime, type PrayerTimeEntry } from './namaz';
import type { Ayah, SearchableAyah, SurahInfo } from './types';

// Public Quran API (alquran.cloud). Text is fetched at runtime, not bundled.
const API_BASE = 'https://api.alquran.cloud/v1';

export const TRANSLATIONS = [
  { id: 'en.itani', label: 'Talal Itani: Clear Qur\'an (plain modern English)' },
  { id: 'en.sahih', label: 'Saheeh International' },
] as const;

export type TranslationId = (typeof TRANSLATIONS)[number]['id'];

const ARABIC_EDITION = 'quran-uthmani';
const TRANSLITERATION_EDITION = 'en.transliteration';

const clean = (s: string) => s.replace(/^\uFEFF/, '').trim();

async function getData(path: string): Promise<any> {
  const res = await fetch(API_BASE + path);
  if (!res.ok) throw new Error(`Network error (${res.status}). Check your connection and try again.`);
  const json = await res.json();
  if (json.code !== 200) throw new Error(json.status || 'The Quran API returned an error.');
  return json.data;
}

export async function fetchSurahList(): Promise<SurahInfo[]> {
  const data: any[] = await getData('/surah');
  return data.map((s) => ({
    number: s.number,
    name: clean(s.name),
    englishName: s.englishName,
    englishNameTranslation: s.englishNameTranslation,
    numberOfAyahs: s.numberOfAyahs,
    revelationType: s.revelationType,
  }));
}

/** Fetch one surah with Arabic, transliteration, and the chosen translation. */
export async function fetchSurah(surah: number, translation: TranslationId): Promise<Ayah[]> {
  const data: any[] = await getData(
    `/surah/${surah}/editions/${ARABIC_EDITION},${TRANSLITERATION_EDITION},${translation}`
  );
  const byEdition = new Map<string, any[]>(data.map((e) => [e.edition.identifier, e.ayahs]));
  const arabic = byEdition.get(ARABIC_EDITION);
  const translit = byEdition.get(TRANSLITERATION_EDITION);
  const english = byEdition.get(translation);
  if (!arabic || !translit || !english) throw new Error('Incomplete data received for this surah.');

  return arabic.map((a, i) => ({
    surah,
    ayah: a.numberInSurah,
    arabic: clean(a.text),
    transliteration: clean(translit[i].text),
    translation: clean(english[i].text),
  }));
}

/**
 * Fetch every ayah's transliteration and translation for search.
 * Two requests (one per edition), each about 1.5 MB.
 */
export async function fetchSearchIndex(translation: TranslationId): Promise<SearchableAyah[]> {
  const [translitData, transData] = await Promise.all([
    getData(`/quran/${TRANSLITERATION_EDITION}`),
    getData(`/quran/${translation}`),
  ]);
  const flatten = (d: any): { surah: number; ayah: number; text: string }[] =>
    d.surahs.flatMap((s: any) => s.ayahs.map((a: any) => ({ surah: s.number, ayah: a.numberInSurah, text: clean(a.text) })));

  const translitList = flatten(translitData);
  const transList = flatten(transData);
  return translitList.map((t, i) => ({
    surah: t.surah,
    ayah: t.ayah,
    transliteration: t.text,
    translation: transList[i].text,
  }));
}

/** Prayer-times API (Aladhan). Free, no key; times are computed for the given coordinates. */
const PRAYER_API_BASE = 'https://api.aladhan.com/v1';

export interface PrayerDay {
  /** DISPLAY_PRAYER_KEYS present in the response, as local Dates for `day`. */
  entries: PrayerTimeEntry[];
  /** Hijri date string from the API, when available (e.g. "12 Rajab 1447"). */
  hijri: string | null;
}

/** Fetch one day's prayer times (Fajr…Isha) for coordinates + calculation method. */
export async function fetchPrayerTimes(
  latitude: number,
  longitude: number,
  day: Date,
  method: number
): Promise<PrayerDay> {
  const path =
    `/timings/${apiDateString(day)}` +
    `?latitude=${latitude}&longitude=${longitude}&method=${method}`;
  const res = await fetch(PRAYER_API_BASE + path);
  if (!res.ok) throw new Error(`Network error (${res.status}). Check your connection and try again.`);
  const json = await res.json();
  if (json.code !== 200) throw new Error(json.status || 'The prayer-times API returned an error.');

  const timings: Record<string, string> = json.data?.timings ?? {};
  const entries: PrayerTimeEntry[] = [];
  for (const [key, value] of Object.entries(timings)) {
    if (typeof value !== 'string') continue;
    const time = parsePrayerTime(value, day);
    if (time) entries.push({ name: key, key, time });
  }
  const h = json.data?.date?.hijri;
  const hijri = h ? `${h.day} ${h.month?.en ?? ''} ${h.year}`.replace(/\s+/g, ' ').trim() : null;
  return { entries, hijri };
}
