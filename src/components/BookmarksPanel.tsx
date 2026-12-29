import { useEffect, useMemo, useState } from 'react';
import { fetchSurah, type TranslationId } from '../api';
import {
  exportBookmarks,
  filterBookmarks,
  groupBookmarks,
  mergeBookmarks,
  parseImportedBookmarks,
} from '../bookmarks';
import type { Ayah, SurahInfo } from '../types';

interface Props {
  bookmarks: string[];
  surahs: SurahInfo[] | null;
  translation: TranslationId;
  onOpen: (surah: number, ayah: number) => void;
  onRemove: (key: string) => void;
  onClear: () => void;
  onImport: (keys: string[]) => void;
}

export default function BookmarksPanel({
  bookmarks,
  surahs,
  translation,
  onOpen,
  onRemove,
  onClear,
  onImport,
}: Props) {
  const [query, setQuery] = useState('');
  const [cache, setCache] = useState<Record<number, Ayah[]>>({});
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const [confirmClear, setConfirmClear] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const nameOf = (n: number) => surahs?.find((s) => s.number === n)?.englishName ?? `Surah ${n}`;
  const surahNames = useMemo(() => {
    const names: Record<number, string> = {};
    for (const s of surahs ?? []) names[s.number] = s.englishName;
    return names;
  }, [surahs]);

  const uniqueSurahs = useMemo(
    () => [...new Set(bookmarks.map((k) => Number(k.split(':')[0])))].sort((a, b) => a - b),
    [bookmarks]
  );

  // Load the bookmarked surahs (once per surah-set/translation) for text previews.
  const surahKey = uniqueSurahs.join(',');
  useEffect(() => {
    if (uniqueSurahs.length === 0) return;
    let cancelled = false;
    setCache({});
    setFailed({});
    Promise.allSettled(uniqueSurahs.map((n) => fetchSurah(n, translation))).then((results) => {
      if (cancelled) return;
      const nextCache: Record<number, Ayah[]> = {};
      const nextFailed: Record<number, boolean> = {};
      results.forEach((r, i) => {
        if (r.status === 'fulfilled') nextCache[uniqueSurahs[i]] = r.value;
        else nextFailed[uniqueSurahs[i]] = true;
      });
      setCache(nextCache);
      setFailed(nextFailed);
    });
    return () => {
      cancelled = true;
    };
    // uniqueSurahs is derived from surahKey; refetch when the set or translation changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [surahKey, translation]);

  const ayahOf = (surah: number, ayah: number) =>
    cache[surah]?.find((a) => a.ayah === ayah);

  const filtered = filterBookmarks(bookmarks, query, surahNames);
  const groups = groupBookmarks(filtered);

  const doExport = () => {
    const text = exportBookmarks(bookmarks, new Date().toISOString());
    const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `noor-bookmarks-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(`Exported ${bookmarks.length} bookmark(s).`);
  };

  const doImport = async (file: File | undefined) => {
    if (!file) return;
    try {
      const parsed = parseImportedBookmarks(await file.text());
      const merged = mergeBookmarks(bookmarks, parsed);
      onImport(parsed);
      setNotice(`Imported ${parsed.length} bookmark(s) — you now have ${merged.length} saved.`);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'That file could not be imported.');
    }
  };

  if (bookmarks.length === 0) {
    return (
      <section className="saved">
        <p className="muted">
          No saved ayahs yet. Tap “☆ Save” on any ayah while reading, or use the ☆ button on search results —
          they'll live here.
        </p>
        <div className="bookmark-actions">
          <label className="button-like" htmlFor="bookmark-import-empty">Import bookmarks</label>
          <input
            id="bookmark-import-empty"
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              void doImport(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        {notice && <p className="muted small-note" role="status">{notice}</p>}
      </section>
    );
  }

  return (
    <section className="saved size-medium">
      <input
        className="filter"
        type="search"
        placeholder="Filter by surah name or reference (e.g. 2:255)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Filter bookmarks"
      />

      {query.trim() && filtered.length === 0 && (
        <p className="muted">No bookmarks match “{query.trim()}”.</p>
      )}

      {groups.map((g) => (
        <div key={g.surah} className="bookmark-group">
          <h3 className="bookmark-group-title">
            ★ {nameOf(g.surah)} <span className="meaning">({g.surah}) · {g.ayahs.length} saved</span>
          </h3>
          {g.ayahs.map((a) => {
            const key = `${g.surah}:${a}`;
            const ayah = ayahOf(g.surah, a);
            return (
              <article key={key} className="ayah saved-card">
                <div className="ayah-top">
                  <span className="ayah-num">{a}</span>
                  <button className="hit-ref saved-open" onClick={() => onOpen(g.surah, a)}>
                    {nameOf(g.surah)} {g.surah}:{a} →
                  </button>
                  <button
                    className="bookmark on"
                    onClick={() => onRemove(key)}
                    aria-label={`Remove bookmark ${g.surah}:${a}`}
                  >
                    ★ Saved
                  </button>
                </div>
                {ayah ? (
                  <>
                    <p className="arabic" dir="rtl" lang="ar">{ayah.arabic}</p>
                    <p className="translit">{ayah.transliteration}</p>
                    <p className="translation">{ayah.translation}</p>
                  </>
                ) : failed[g.surah] ? (
                  <p className="muted small-note">Text couldn't be loaded right now — tap the reference to open it.</p>
                ) : (
                  <p className="muted">Loading…</p>
                )}
              </article>
            );
          })}
        </div>
      ))}

      <div className="bookmark-actions">
        <button onClick={doExport}>Export bookmarks</button>
        <label className="button-like" htmlFor="bookmark-import">Import bookmarks</label>
        <input
          id="bookmark-import"
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            void doImport(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button
          className="danger-ghost"
          onClick={() => {
            if (confirmClear) {
              onClear();
              setConfirmClear(false);
              setNotice('All bookmarks cleared.');
            } else {
              setConfirmClear(true);
            }
          }}
        >
          {confirmClear ? `Tap again to clear all ${bookmarks.length}` : 'Clear all'}
        </button>
      </div>
      {notice && <p className="muted small-note" role="status">{notice}</p>}
      <p className="muted small-note">
        Bookmarks live on this device. Export makes a backup file you can import again here (merged with what you have).
      </p>
    </section>
  );
}
