// Dhikr guide content. Arabic phrases are standard wording from the hadith collections cited.
// Please have a qualified scholar review this file before release.

export type DhikrGroup = 'after-prayer' | 'morning-evening' | 'before-sleep' | 'anytime';

export interface Dhikr {
  id: string;
  group: DhikrGroup;
  title: string;
  when: string;       // when to say it
  count: number;      // how many times
  arabic?: string;
  transliteration?: string;
  translation?: string;
  quran?: { surah: number; from: number; to: number }; // text fetched from the Quran API
  source: string;
}

export const GROUP_INFO: Record<DhikrGroup, { title: string; intro: string }> = {
  'after-prayer': {
    title: 'After each prayer',
    intro: 'Say these after each obligatory prayer, while still seated.',
  },
  'morning-evening': {
    title: 'Morning and evening',
    intro: 'Say these after Fajr and after Asr, or from after Fajr until sunrise and from after Asr until sunset.',
  },
  'before-sleep': {
    title: 'Before sleep',
    intro: 'Say these when you lie down for the night.',
  },
  anytime: {
    title: 'Anytime',
    intro: 'Good to say throughout the day.',
  },
};

export const AYATUL_KURSI = {
  surah: 2,
  ayah: 255,
  virtue:
    'The Prophet (peace be upon him) called Ayatul Kursi the greatest verse in the Book of Allah (Sahih Muslim). Many scholars recommend reciting it after each obligatory prayer, when going to sleep, and in the morning and evening.',
  source: 'Sahih Muslim; An-Nasa\'i',
};

export const DHIKR: Dhikr[] = [
  // After prayer
  {
    id: 'subhanallah-33',
    group: 'after-prayer',
    title: 'Glorify Allah',
    when: 'After each prayer',
    count: 33,
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'Subhanallah',
    translation: 'Glory be to Allah.',
    source: 'Sahih Muslim (Abu Hurairah)',
  },
  {
    id: 'alhamdulillah-33',
    group: 'after-prayer',
    title: 'Praise Allah',
    when: 'After each prayer',
    count: 33,
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alhamdulillah',
    translation: 'All praise is for Allah.',
    source: 'Sahih Muslim (Abu Hurairah)',
  },
  {
    id: 'allahu-akbar-34',
    group: 'after-prayer',
    title: 'Declare Allah\'s greatness',
    when: 'After each prayer',
    count: 34,
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allahu Akbar',
    translation: 'Allah is the Greatest.',
    source: 'Sahih Muslim (Abu Hurairah)',
  },
  {
    id: 'completion-1',
    group: 'after-prayer',
    title: 'Completing the 100',
    when: 'Once, after the 33 + 33 + 34',
    count: 1,
    arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration: 'La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ala kulli shay\'in qadeer',
    translation: 'There is no god but Allah, alone, with no partner. To Him belongs the dominion, and to Him belongs all praise, and He is able to do all things.',
    source: 'Sahih Muslim (Abu Hurairah)',
  },
  {
    id: 'istighfar-3',
    group: 'after-prayer',
    title: 'Seek forgiveness',
    when: 'After each prayer',
    count: 3,
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullah',
    translation: 'I seek forgiveness from Allah.',
    source: 'Sahih Muslim (Thawban)',
  },
  // Morning and evening
  {
    id: 'ikhlas-falaq-nas-3',
    group: 'morning-evening',
    title: 'Al-Ikhlas, Al-Falaq, An-Nas',
    when: 'Morning and evening',
    count: 3,
    quran: { surah: 112, from: 1, to: 4 },
    source: 'Abu Dawud; At-Tirmidhi',
  },
  {
    id: 'protection-3',
    group: 'morning-evening',
    title: 'Protection from harm',
    when: 'Morning and evening',
    count: 3,
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: 'Bismillahil-ladhi la yadurru ma\'a ismihi shay\'un fil-ardi wa la fis-sama\', wa huwas-sami\'ul-\'alim',
    translation: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    source: 'Abu Dawud; At-Tirmidhi',
  },
  {
    id: 'ayatul-kursi-morning',
    group: 'morning-evening',
    title: 'Ayatul Kursi',
    when: 'Morning and evening',
    count: 1,
    quran: { surah: 2, from: 255, to: 255 },
    source: 'Sahih Muslim; An-Nasa\'i',
  },
  // Before sleep
  {
    id: 'ayatul-kursi-sleep',
    group: 'before-sleep',
    title: 'Ayatul Kursi',
    when: 'Before sleep',
    count: 1,
    quran: { surah: 2, from: 255, to: 255 },
    source: 'Sahih al-Bukhari',
  },
  {
    id: 'quls-sleep',
    group: 'before-sleep',
    title: 'Al-Ikhlas, Al-Falaq, An-Nas',
    when: 'Before sleep. Blow into your cupped hands and wipe over your body.',
    count: 3,
    quran: { surah: 112, from: 1, to: 4 },
    source: 'Sahih al-Bukhari',
  },
  {
    id: 'bismika-sleep',
    group: 'before-sleep',
    title: 'Going to sleep',
    when: 'When you lie down',
    count: 1,
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
    transliteration: 'Bismika Allahumma amutu wa ahya',
    translation: 'In Your name, O Allah, I die and I live.',
    source: 'Sahih al-Bukhari',
  },
  // Anytime
  {
    id: 'subhan-bihamdihi-100',
    group: 'anytime',
    title: 'Glory and praise',
    when: 'Anytime',
    count: 100,
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subhanallahi wa bihamdihi',
    translation: 'Glory be to Allah and praise Him.',
    source: 'Sahih al-Bukhari; Sahih Muslim',
  },
  {
    id: 'hawla-1',
    group: 'anytime',
    title: 'Trust in Allah',
    when: 'Anytime. The Prophet (peace be upon him) called it a treasure from the treasures of Paradise.',
    count: 1,
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    translation: 'There is no power and no strength except with Allah.',
    source: 'Sahih al-Bukhari; Sahih Muslim',
  },
];
