import type { TranslationId } from './api';
import { TRANSLATIONS } from './api';

export type TextSize = 'small' | 'medium' | 'large';

export interface Settings {
  translation: TranslationId;
  textSize: TextSize;
  lastSurah: number;
  bookmarks: string[]; // "surah:ayah"
}

const KEY = 'quran-reader:v1';

const defaults: Settings = {
  translation: 'en.itani',
  textSize: 'medium',
  lastSurah: 1,
  bookmarks: [],
};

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
