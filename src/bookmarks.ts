// Bookmark helpers: keys are "surah:ayah" strings (the storage format used
// since 1.x). These pure utilities validate, sort, group, count, filter,
// and export/import bookmark lists. The reading bookmark (where the user
// left off) is a single validated {surah, ayah} reference.

import type { ReadingBookmark } from './types';

/** Validate an unknown value as a reading bookmark; null when invalid. */
export function parseReadingBookmark(value: unknown): ReadingBookmark | null {
  if (!value || typeof value !== 'object') return null;
  const { surah, ayah } = value as Partial<ReadingBookmark>;
  if (
    typeof surah !== 'number' || typeof ayah !== 'number' ||
    !Number.isInteger(surah) || !Number.isInteger(ayah) ||
    surah < 1 || surah > 114 || ayah < 1
  ) {
    return null;
  }
  return { surah, ayah };
}

/** True when a reading bookmark points at the given surah/ayah. */
export function isReadingBookmarkAt(
  bookmark: ReadingBookmark | null | undefined,
  surah: number,
  ayah: number
): boolean {
  return bookmark?.surah === surah && bookmark.ayah === ayah;
}

export interface BookmarkRef {
  surah: number;
  ayah: number;
}

export interface BookmarkGroup {
  surah: number;
  ayahs: number[];
}

export const bookmarkKey = (surah: number, ayah: number): string => `${surah}:${ayah}`;

/** Parse "surah:ayah"; returns null for anything malformed or out of range. */
export function parseBookmarkKey(key: string): BookmarkRef | null {
  const match = /^(\d+):(\d+)$/.exec(key.trim());
  if (!match) return null;
  const surah = Number(match[1]);
  const ayah = Number(match[2]);
  if (surah < 1 || surah > 114 || ayah < 1) return null;
  return { surah, ayah };
}

/** Valid, de-duplicated keys sorted in Quran order (surah, then ayah). */
export function sortBookmarks(keys: readonly string[]): string[] {
  const refs = new Map<string, BookmarkRef>();
  for (const k of keys) {
    const ref = parseBookmarkKey(k);
    if (ref) refs.set(bookmarkKey(ref.surah, ref.ayah), ref);
  }
  return [...refs.values()]
    .sort((a, b) => a.surah - b.surah || a.ayah - b.ayah)
    .map((r) => bookmarkKey(r.surah, r.ayah));
}

/** Merge two lists into one sorted, de-duplicated list. */
export function mergeBookmarks(a: readonly string[], b: readonly string[]): string[] {
  return sortBookmarks([...a, ...b]);
}

/** Group sorted bookmarks by surah. */
export function groupBookmarks(keys: readonly string[]): BookmarkGroup[] {
  const groups: BookmarkGroup[] = [];
  for (const key of sortBookmarks(keys)) {
    const ref = parseBookmarkKey(key)!;
    const last = groups[groups.length - 1];
    if (last && last.surah === ref.surah) last.ayahs.push(ref.ayah);
    else groups.push({ surah: ref.surah, ayahs: [ref.ayah] });
  }
  return groups;
}

/** Bookmark count per surah, e.g. { 2: 3 }. */
export function countBySurah(keys: readonly string[]): Record<number, number> {
  const counts: Record<number, number> = {};
  for (const g of groupBookmarks(keys)) counts[g.surah] = g.ayahs.length;
  return counts;
}

/**
 * Filter bookmarks by a query matched (case-insensitively) against the
 * "surah:ayah" reference, the surah number, and optional surah names
 * (englishName keyed by surah number).
 */
export function filterBookmarks(
  keys: readonly string[],
  query: string,
  surahNames?: Readonly<Record<number, string>>
): string[] {
  const q = query.trim().toLowerCase();
  const sorted = sortBookmarks(keys);
  if (!q) return sorted;
  return sorted.filter((key) => {
    const ref = parseBookmarkKey(key)!;
    const name = surahNames?.[ref.surah]?.toLowerCase() ?? '';
    return (
      key.toLowerCase().includes(q) ||
      String(ref.surah) === q ||
      String(ref.ayah) === q ||
      name.includes(q)
    );
  });
}

/** Serialize bookmarks to a portable JSON backup. */
export function exportBookmarks(keys: readonly string[], exportedAt: string): string {
  return JSON.stringify(
    { app: 'Noor', kind: 'bookmarks', version: 1, exportedAt, bookmarks: sortBookmarks(keys) },
    null,
    2
  );
}

/**
 * Parse an exported backup (or a plain JSON array of "surah:ayah" strings).
 * Returns the sorted, valid keys; throws with a friendly message otherwise.
 */
export function parseImportedBookmarks(text: string): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('That file is not valid JSON.');
  }
  const list = Array.isArray(data) ? data : (data as { bookmarks?: unknown })?.bookmarks;
  if (!Array.isArray(list) || !list.every((x) => typeof x === 'string')) {
    throw new Error('Expected a bookmarks backup file from Noor.');
  }
  const valid = sortBookmarks(list as string[]);
  if (valid.length === 0) throw new Error('No valid bookmarks were found in that file.');
  return valid;
}
