// Namaz (prayer) data and helpers: the five daily prayers, rak'ah guides,
// calculation methods, and small pure utilities used by NamazPanel.

export interface PrayerTimeEntry {
  /** Display name, e.g. "Maghrib". */
  name: string;
  /** Aladhan API key, e.g. "Maghrib" ("Sunrise" is display-only). */
  key: string;
  /** Local Date for this prayer time. */
  time: Date;
}

export interface RaksaPart {
  kind: 'Fard' | 'Sunnah' | 'Nafl' | 'Witr';
  count: number;
}

export interface PrayerGuide {
  name: string;
  /** Total rak'ahs, shown as a quick summary. */
  total: string;
  parts: RaksaPart[];
  note: string;
}

/** The five obligatory prayers, in order. (Sunrise ends Fajr's time; it is not itself a prayer.) */
export const OBLIGATORY_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

/** Ordered keys shown in the times list, including Sunrise. */
export const DISPLAY_PRAYER_KEYS = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;

export const PRAYER_METHODS = [
  { id: 2, label: 'ISNA (North America)' },
  { id: 3, label: 'Muslim World League' },
  { id: 4, label: 'Umm al-Qura, Makkah' },
  { id: 5, label: 'Egyptian General Authority' },
  { id: 11, label: 'Turkey (Diyanet)' },
  { id: 8, label: 'Gulf region' },
  { id: 1, label: 'University of Karachi' },
] as const;

export const DEFAULT_PRAYER_METHOD = 2;

export function prayerMethodLabel(id: number): string {
  return PRAYER_METHODS.find((m) => m.id === id)?.label ?? `Method ${id}`;
}

/**
 * Rak'ah breakdowns of the five daily prayers (the common practice; small
 * differences between schools exist — see the note in the panel).
 */
export const PRAYER_GUIDES: PrayerGuide[] = [
  {
    name: 'Fajr',
    total: '4 rak‘ahs',
    parts: [
      { kind: 'Sunnah', count: 2 },
      { kind: 'Fard', count: 2 },
    ],
    note: 'The 2 Sunnah before Fajr are strongly emphasized.',
  },
  {
    name: 'Dhuhr',
    total: '10 rak‘ahs',
    parts: [
      { kind: 'Sunnah', count: 4 },
      { kind: 'Fard', count: 4 },
      { kind: 'Sunnah', count: 2 },
    ],
    note: '2 extra Nafl after Dhuhr are commonly added.',
  },
  {
    name: 'Asr',
    total: '4 rak‘ahs',
    parts: [{ kind: 'Fard', count: 4 }],
    note: 'No Sunnah rak‘ahs are attached to Asr in most practice.',
  },
  {
    name: 'Maghrib',
    total: '5 rak‘ahs',
    parts: [
      { kind: 'Fard', count: 3 },
      { kind: 'Sunnah', count: 2 },
    ],
    note: '2 extra Nafl after Maghrib are commonly added.',
  },
  {
    name: 'Isha',
    total: '9 rak‘ahs',
    parts: [
      { kind: 'Fard', count: 4 },
      { kind: 'Sunnah', count: 2 },
      { kind: 'Witr', count: 3 },
    ],
    note: 'Plus 2 Nafl before Witr in many traditions. Witr is prayed last.',
  },
];

/** A short, simplified sequence of one rak'ah/prayer, common to all five prayers. */
export const PRAYER_STEPS: string[] = [
  'Make wudu (ablution), then stand facing the qibla.',
  'Make your intention (niyyah) for the prayer you are about to pray.',
  'Raise your hands and say “Allahu Akbar” (Takbiratul Ihram), then fold your hands.',
  'Recite Surah Al-Fatiha. In the first two rak‘ahs of the obligatory prayers, a short surah or verses may follow it.',
  'Bow (ruku‘), saying “Subhana Rabbiyal Azeem” (Glory be to my Lord, the Most Great). Rise, saying “Sami‘ Allahu liman hamidah” (Allah hears the one who praises Him).',
  'Prostrate (sujud) twice, saying “Subhana Rabbiyal A‘la” (Glory be to my Lord, the Most High).',
  'Sit for the Tashahhud as completed, then give salams to your right and left: “Assalamu alaikum wa rahmatullah” (peace and mercy of Allah be upon you) — ending the prayer.',
  'After Fajr and Maghrib, remembrances are often added (see the Dhikr tab).',
];

/**
 * Parse an Aladhan time like "05:32" or "05:32 (PDT)" into a Date on `day`
 * (local time). Returns null when there is no HH:MM in the string.
 */
export function parsePrayerTime(value: string, day: Date): Date | null {
  const match = value.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  const date = new Date(day);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

/** First entry strictly after `now`, or undefined when the day is over. */
export function getNextPrayer(entries: PrayerTimeEntry[], now: Date): PrayerTimeEntry | undefined {
  return entries.find((e) => e.time.getTime() > now.getTime());
}

/** Format a millisecond duration as H:MM:SS (hours without padding). */
export function formatCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${hours}:${pad(minutes)}:${pad(seconds)}`;
}

/** "DD-MM-YYYY" for the Aladhan timings endpoint, in local time. */
export function apiDateString(day: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(day.getDate())}-${pad(day.getMonth() + 1)}-${day.getFullYear()}`;
}
