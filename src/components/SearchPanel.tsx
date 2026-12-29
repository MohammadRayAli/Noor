import { useEffect, useMemo, useState } from 'react';
import { fetchSearchIndex, type TranslationId } from '../api';
import { searchAyahs, type SearchHit } from '../search';
import type { SearchableAyah, SurahInfo } from '../types';

interface Props {
  translation: TranslationId;
  surahs: SurahInfo[] | null;
  bookmarks: string[];
  onToggleBookmark: (key: string) => void;
  onOpen: (surah: number, ayah: number) => void;
}

export default function SearchPanel({ translation, surahs, bookmarks, onToggleBookmark, onOpen }: Props) {
  const [index, setIndex] = useState<SearchableAyah[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    setIndex(null);
    setError(null);
    fetchSearchIndex(translation)
      .then((data) => !cancelled && setIndex(data))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [translation]);

  const hits: SearchHit[] = useMemo(
    () => (index ? searchAyahs(index, query, 100) : []),
    [index, query]
  );

  const nameOf = (n: number) => surahs?.find((s) => s.number === n)?.englishName ?? `Surah ${n}`;

  return (
    <section>
      <input
        className="filter"
        type="search"
        placeholder="Search English or transliteration"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Search the Quran"
        disabled={!index}
      />
      {!index && !error && <p className="muted">Loading the search index (one-time, about 3 MB)…</p>}
      {error && <p className="error">{error}</p>}
      {index && query.trim() && (
        <p className="muted">{hits.length === 100 ? 'Showing first 100 results' : `${hits.length} result(s)`}</p>
      )}
      <ul className="hit-list">
        {hits.map((h) => {
          const key = `${h.surah}:${h.ayah}`;
          const saved = bookmarks.includes(key);
          return (
            <li key={key} className="bookmark-row">
              <button className="hit" onClick={() => onOpen(h.surah, h.ayah)}>
                <div className="hit-ref">{nameOf(h.surah)} {h.surah}:{h.ayah}</div>
                <div className="translation">{h.translation}</div>
              </button>
              <button
                className={`bookmark ${saved ? 'on' : ''}`}
                onClick={() => onToggleBookmark(key)}
                aria-pressed={saved}
                aria-label={saved ? `Remove bookmark for ayah ${h.surah}:${h.ayah}` : `Bookmark ayah ${h.surah}:${h.ayah}`}
              >
                {saved ? '★' : '☆'}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
