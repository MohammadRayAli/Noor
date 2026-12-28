import { describe, expect, it } from 'vitest';
import { normalize, searchAyahs } from './search';
import type { SearchableAyah } from './types';

const index: SearchableAyah[] = [
  { surah: 2, ayah: 2, transliteration: 'Zaalikal Kitaabu laa raiba feeh', translation: 'This is the Book in which there is no doubt' },
  { surah: 1, ayah: 2, transliteration: 'Alhamdu lillaahi Rabbil \'aalameen', translation: 'All praise is for Allah, Lord of the worlds.' },
  { surah: 2, ayah: 255, transliteration: 'Allaahu laa ilaaha illaa Huwal Hayyul Qayyoom', translation: 'Allah! There is no deity except Him, the Ever-Living, the Sustainer.' },
];

describe('normalize', () => {
  it('removes diacritics, punctuation, and case', () => {
    expect(normalize('ٱلْحَمْدُ')).toBe(normalize('الحمد'));
    expect(normalize('Allah!')).toBe('allah');
  });
  it('unifies alif forms', () => {
    expect(normalize('إيمان')).toBe(normalize('ايمان'));
  });
});

describe('searchAyahs', () => {
  it('returns nothing for an empty query', () => {
    expect(searchAyahs(index, '   ')).toEqual([]);
  });
  it('matches every word, ignoring case and punctuation', () => {
    const hits = searchAyahs(index, 'lord, WORLDS');
    expect(hits.map((h) => `${h.surah}:${h.ayah}`)).toEqual(['1:2']);
  });
  it('finds transliteration text', () => {
    expect(searchAyahs(index, 'kitaabu').map((h) => h.surah)).toEqual([2]);
  });
  it('respects the limit', () => {
    expect(searchAyahs(index, 'is', 1)).toHaveLength(1);
  });
});
