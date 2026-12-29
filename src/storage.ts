import type { TranslationId } from './api';
import { TRANSLATIONS } from './api';
import { parseReadingBookmark } from './bookmarks';
import { DEFAULT_PRAYER_METHOD } from './namaz';
import type { ReadingBookmark } from './types';

export type TextSize = 'small' | 'medium' | 'large';

export interface PrayerLocation {
  lat: number;
  lng: number;
}

export interface Settings {
  translation: TranslationId;
  textSize: TextSize;
  lastSurah: number;
  bookmarks: string[]; // "surah:ayah" saved ayahs (Saved tab)
  /** Where the user left off — shown as the "Continue" banner. */
  readingBookmark: ReadingBookmark | null;
  /** Cached coordinates for prayer times, after the user allows location. */
  prayerLocation: PrayerLocation | null;
  /** Aladhan calculation method id (see namaz.ts PRAYER_METHODS). */
  prayerMethod: number;
}

const KEY = 'quran-reader:v1';

const defaults: Settings = {
  translation: 'en.itani',
  textSize: 'medium',
  lastSurah: 1,
  bookmarks: [],
  readingBookmark: null,
  prayerLocation: null,
  prayerMethod: DEFAULT_PRAYER_METHOD,
};

function validLocation(value: unknown): PrayerLocation | null {
  if (!value || typeof value !== 'object') return null;
  const { lat, lng } = value as Partial<PrayerLocation>;
  if (
    typeof lat !== 'number' || typeof lng !== 'number' ||
    !Number.isFinite(lat) || !Number.isFinite(lng) ||
    lat < -90 || lat > 90 || lng < -180 || lng > 180
  ) {
    return null;
  }
  return { lat, lng };
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...defaults };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    const validTranslation = TRANSLATIONS.some((t) => t.id === parsed.translation);
    return {
      translation: validTranslation ? (parsed.translation as TranslationId) : defaults.translation,
      textSize: parsed.textSize ?? defaults.textSize,
      lastSurah: Number(parsed.lastSurah) || defaults.lastSurah,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks.filter((b) => typeof b === 'string') : [],
      readingBookmark: parseReadingBookmark(parsed.readingBookmark),
      prayerLocation: validLocation(parsed.prayerLocation),
      prayerMethod:
        typeof parsed.prayerMethod === 'number' && Number.isInteger(parsed.prayerMethod) && parsed.prayerMethod >= 0 && parsed.prayerMethod <= 20
          ? parsed.prayerMethod
          : defaults.prayerMethod,
    };
  } catch {
    return { ...defaults };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage may be unavailable (private mode, full quota). The app still works.
  }
}
