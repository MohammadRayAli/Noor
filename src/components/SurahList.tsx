import { useMemo, useState } from 'react';
import { countBySurah } from '../bookmarks';
import type { SurahInfo } from '../types';

interface Props {
  surahs: SurahInfo[] | null;
  error: string | null;
  bookmarks?: string[];
  onOpen: (surah: number) => void;
}

export default function SurahList({ surahs, error, bookmarks = [], onOpen }: Props) {
  const bookmarkCounts = useMemo(() => countBySurah(bookmarks), [bookmarks]);
  const [filter, setFilter] = useState('');

  const visible = useMemo(() => {
    if (!surahs) return [];
    const q = filter.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number) === q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(filter.trim())
    );
  }, [surahs, filter]);

  return (
    <section className="list-section">
      <input
        className="filter"
        type="search"
        placeholder="Search surahs"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        aria-label="Find a surah"
      />
      {error && <p className="error">{error}</p>}
      {!surahs && !error && <p className="muted">Loading surahs…</p>}
      <ul className="surah-list">
        {visible.map((s) => (
          <li key={s.number}>
            <button className="surah-row" onClick={() => onOpen(s.number)}>
              <span className="num">{s.number}</span>
              <span className="names">
                <span className="en">
                  {s.englishName}
                  {bookmarkCounts[s.number] > 0 && (
                    <span className="surah-bookmark-count" aria-label={`${bookmarkCounts[s.number]} bookmark(s) in this surah`}>
                      ★ {bookmarkCounts[s.number]}
                    </span>
                  )}
                </span>
                <span className="meaning">
                  {s.englishNameTranslation} · {s.revelationType} · {s.numberOfAyahs} ayahs
                </span>
              </span>
              <span className="ar" dir="rtl">{s.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
