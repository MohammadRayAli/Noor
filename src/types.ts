export interface SurahInfo {
  number: number;
  name: string; // Arabic name
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

export interface Ayah {
  surah: number;
  ayah: number;
  arabic: string;
  transliteration: string;
  translation: string;
}

/** The reader's saved place: where to resume ("Continue — Surah …, Ayah …"). */
export interface ReadingBookmark {
  surah: number;
  ayah: number;
}

export interface SearchableAyah {
  surah: number;
  ayah: number;
  transliteration: string;
  translation: string;
}
