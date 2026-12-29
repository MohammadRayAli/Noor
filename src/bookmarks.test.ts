import { describe, expect, it } from 'vitest';
import {
  countBySurah,
  exportBookmarks,
  filterBookmarks,
  groupBookmarks,
  mergeBookmarks,
  parseBookmarkKey,
  parseImportedBookmarks,
  sortBookmarks,
} from './bookmarks';

describe('parseBookmarkKey', () => {
  it('parses valid keys', () => {
    expect(parseBookmarkKey('2:255')).toEqual({ surah: 2, ayah: 255 });
    expect(parseBookmarkKey(' 114:6 ')).toEqual({ surah: 114, ayah: 6 });
  });
  it('rejects malformed or out-of-range keys', () => {
    for (const bad of ['', 'x', '0:1', '115:1', '1:0', '1', '1:2:3', 'a:b', '-1:2']) {
      expect(parseBookmarkKey(bad), bad).toBeNull();
    }
  });
});

describe('sort / merge / group / count', () => {
  it('sorts in Quran order and de-duplicates', () => {
    expect(sortBookmarks(['2:255', '1:1', '2:255', 'junk', '2:1'])).toEqual(['1:1', '2:1', '2:255']);
  });
  it('merges lists', () => {
    expect(mergeBookmarks(['2:1'], ['1:7', '2:1'])).toEqual(['1:7', '2:1']);
  });
  it('groups by surah', () => {
    expect(groupBookmarks(['2:255', '1:1', '2:1'])).toEqual([
      { surah: 1, ayahs: [1] },
      { surah: 2, ayahs: [1, 255] },
    ]);
  });
  it('counts per surah', () => {
    expect(countBySurah(['2:255', '2:1', '36:1'])).toEqual({ 2: 2, 36: 1 });
  });
});

describe('filterBookmarks', () => {
  const keys = ['1:1', '2:255', '36:1'];
  const names = { 1: 'Al-Fatihah', 2: 'Al-Baqarah', 36: 'Ya-Sin' };
  it('matches by name, reference, and numbers', () => {
    expect(filterBookmarks(keys, 'baqarah', names)).toEqual(['2:255']);
    expect(filterBookmarks(keys, '36:1', names)).toEqual(['36:1']);
    expect(filterBookmarks(keys, '2', names)).toEqual(['2:255']);
    expect(filterBookmarks(keys, '', names)).toEqual(['1:1', '2:255', '36:1']);
  });
});

describe('export / import round trip', () => {
  it('exports a portable backup and parses it back', () => {
    const text = exportBookmarks(['2:255', '1:1'], '2026-12-29T00:00:00.000Z');
    const parsed = JSON.parse(text);
    expect(parsed).toMatchObject({ app: 'Noor', kind: 'bookmarks', version: 1 });
    expect(parseImportedBookmarks(text)).toEqual(['1:1', '2:255']);
  });
  it('also accepts a plain JSON array of keys', () => {
    expect(parseImportedBookmarks('["36:1","1:1"]')).toEqual(['1:1', '36:1']);
  });
  it('rejects invalid files with a friendly error', () => {
    expect(() => parseImportedBookmarks('not json')).toThrow(/not valid JSON/);
    expect(() => parseImportedBookmarks('{"x":1}')).toThrow(/bookmarks backup/);
    expect(() => parseImportedBookmarks('["junk"]')).toThrow(/No valid bookmarks/);
  });
});
