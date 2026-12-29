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

/**
 * A stage-by-stage walkthrough of one prayer, in the same three-line format
 * as the reader: Arabic, transliteration, translation. The `fatiha` stage is
 * fetched from the Quran API (Surah Al-Fatiha) so it follows the reader's
 * chosen translation; the rest are short well-known phrases written here.
 */
export interface NamazStage {
  title: string;
  arabic?: string;
  transliteration?: string;
  translation?: string;
  note?: string;
  /** Render Surah Al-Fatiha (1:1-7) from the Quran API instead of static text. */
  fatiha?: boolean;
}

export const NAMAZ_STAGES: NamazStage[] = [
  {
    title: 'Before you start',
    note: 'Make wudu, face the qibla, and form the intention (niyyah) in your heart for the prayer you are about to pray. The intention does not need to be spoken aloud.',
  },
  {
    title: 'Takbiratul Ihram — opening takbir',
    arabic: 'ٱللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest.',
    note: 'Raise your hands, say this, then place your right hand over your left. From here, worldly talk and actions are left behind.',
  },
  {
    title: 'Thana — opening supplication',
    arabic: 'سُبْحَانَكَ ٱللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ ٱسْمُكَ، وَتَعَالَىٰ جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ',
    transliteration: "Subhanaka Allahumma wa bihamdika, wa tabarakasmuka, wa ta'ala jadduka, wa la ilaha ghayruk.",
    translation: 'Glory be to You, O Allah, and praise be to You. Blessed is Your name, exalted is Your majesty, and there is no god but You.',
    note: 'Recited quietly. Wording varies slightly between schools — the essentials are glorifying Allah and affirming His oneness.',
  },
  {
    title: 'Seeking refuge, then Al-Fatiha',
    arabic: 'أَعُوذُ بِٱللَّهِ مِنَ ٱلشَّيْطَانِ ٱلرَّجِيمِ',
    transliteration: "A'udhu billahi minash-shaytanir-rajeem.",
    translation: 'I seek refuge in Allah from the accursed Satan.',
    note: 'Said quietly, then the Basmalah (below) and Surah Al-Fatiha — recited in every rak‘ah.',
  },
  {
    title: 'Al-Fatiha',
    fatiha: true,
    note: 'The opening chapter of the Quran, recited in every rak‘ah.',
  },
  {
    title: "After Al-Fatiha",
    note: 'In the first two rak‘ahs of the obligatory prayers, a short surah or some verses (for example Surah Al-Ikhlas, 112) may be recited after Al-Fatiha. You can open it from the Quran tab.',
  },
  {
    title: 'Ruku‘ — bowing',
    arabic: 'سُبْحَانَ رَبِّيَ ٱلْعَظِيمِ',
    transliteration: "Subhana Rabbiyal-'Azim.",
    translation: 'Glory be to my Lord, the Most Great.',
    note: 'Bow with a straight back, hands on knees, and repeat three times.',
  },
  {
    title: 'Rising from ruku‘',
    arabic: 'سَمِعَ ٱللَّهُ لِمَنْ حَمِدَهُ',
    transliteration: "Sami'Allahu liman hamidah.",
    translation: 'Allah hears the one who praises Him.',
    note: 'Rise to standing, then say:',
  },
  {
    title: 'Standing after ruku‘',
    arabic: 'رَبَّنَا وَلَكَ ٱلْحَمْدُ',
    transliteration: 'Rabbana wa lakal-hamd.',
    translation: 'Our Lord, to You belongs all praise.',
  },
  {
    title: 'Sujud — prostration',
    arabic: 'سُبْحَانَ رَبِّيَ ٱلْأَعْلَىٰ',
    transliteration: "Subhana Rabbiyal-A'la.",
    translation: 'Glory be to my Lord, the Most High.',
    note: 'Prostrate with forehead on the ground and repeat three times, twice (two sujuds per rak‘ah).',
  },
  {
    title: 'Sitting between the two sujuds',
    arabic: 'رَبِّ ٱغْفِرْ لِي',
    transliteration: 'Rabbighfir li.',
    translation: 'My Lord, forgive me.',
    note: 'A short pause sitting briefly. This completes one rak‘ah — stand again for the next.',
  },
  {
    title: 'Final sitting — Tashahhud',
    arabic: 'ٱلتَّحِيَّاتُ لِلَّهِ وَٱلصَّلَوَاتُ وَٱلطَّيِّبَاتُ. ٱلسَّلَامُ عَلَيْكَ أَيُّهَا ٱلنَّبِيُّ وَرَحْمَةُ ٱللَّهِ وَبَرَكَاتُهُ. ٱلسَّلَامُ عَلَيْنَا وَعَلَىٰ عِبَادِ ٱللَّهِ ٱلصَّالِحِينَ. أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا ٱللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ',
    transliteration: "At-tahiyyatu lillahi was-salawatu wat-tayyibat. As-salamu 'alayka ayyuhan-nabiyyu wa rahmatullahi wa barakatuh. As-salamu 'alayna wa 'ala 'ibadillahis-salihin. Ashhadu an la ilaha illallah, wa ashhadu anna Muhammadan 'abduhu wa rasuluh.",
    translation: "All greetings, prayers and pure words are for Allah. Peace be upon you, O Prophet, and Allah's mercy and blessings. Peace be upon us and upon Allah's righteous servants. I bear witness that there is no god but Allah, and I bear witness that Muhammad is His servant and Messenger.",
    note: 'Recited in the sitting after the second rak‘ah, and again at the end of longer prayers.',
  },
  {
    title: 'Durood Ibrahim',
    arabic: 'ٱللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. ٱللَّهُمَّ بَارِكْ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَىٰ إِبْرَاهِيمَ وَعَلَىٰ آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ',
    transliteration: "Allahumma salli 'ala Muhammadin wa 'ala ali Muhammad, kama sallayta 'ala Ibrahima wa 'ala ali Ibrahim, innaka hamidum majid. Allahumma barik 'ala Muhammadin wa 'ala ali Muhammad, kama barakta 'ala Ibrahima wa 'ala ali Ibrahim, innaka hamidum majid.",
    translation: "O Allah, send blessings upon Muhammad and upon the family of Muhammad, as You sent blessings upon Ibrahim and upon the family of Ibrahim. You are Praiseworthy, Glorious. O Allah, bless Muhammad and upon the family of Muhammad, as You blessed Ibrahim and upon the family of Ibrahim. You are Praiseworthy, Glorious.",
    note: 'Send blessings on the Prophet Muhammad ﷺ in the final sitting, after the Tashahhud.',
  },
  {
    title: 'Du‘a before ending',
    arabic: 'رَبَّنَا آتِنَا فِي ٱلدُّنْيَا حَسَنَةً وَفِي ٱلْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ ٱلنَّارِ',
    transliteration: "Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adhaban-nar.",
    translation: 'Our Lord, give us good in this world and good in the Hereafter, and shield us from the punishment of the Fire. (Quran 2:201)',
    note: 'Or make any sincere du‘a here, in your own words and language, before ending the prayer.',
  },
  {
    title: 'Tasleem — ending the prayer',
    arabic: 'ٱلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ ٱللَّهِ',
    transliteration: "As-salamu 'alaykum wa rahmatullah.",
    translation: 'Peace be upon you and the mercy of Allah.',
    note: 'Turn your head to the right, say it, then to the left and say it again — the prayer has ended.',
  },
  {
    title: 'After the prayer',
    note: 'Stay a moment for remembrance: the Dhikr tab has the after-prayer adhkar (SubhanAllah, Alhamdulillah, Allahu Akbar — 33 times each — and Ayatul Kursi).',
  },
];
