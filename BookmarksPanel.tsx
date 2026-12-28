import type { SurahInfo } from '../types';

interface Props {
  bookmarks: string[];
  surahs: SurahInfo[] | null;
  onOpen: (surah: number, ayah: number) => void;
  onRemove: (key: string) => void;
}

export default function BookmarksPanel({ bookmarks, surahs, onOpen, onRemove }: Props) {
  const nameOf = (n: number) => surahs?.find((s) => s.number === n)?.englishName ?? `Surah ${n}`;

  if (bookmarks.length === 0) {
    return <p className="muted">No saved ayahs yet. Tap “☆ Save” on any ayah while reading.</p>;
  }

  return (
    <ul className="hit-list">
      {bookmarks.map((key) => {
        const [s, a] = key.split(':').map(Number);
        return (
          <li key={key} className="bookmark-row">
            <button className="hit" onClick={() => onOpen(s, a)}>
              <div className="hit-ref">★ {nameOf(s)} {s}:{a}</div>
            </button>
            <button className="ghost" onClick={() => onRemove(key)} aria-label={`Remove bookmark ${s}:${a}`}>Remove</button>
          </li>
        );
      })}
    </ul>
  );
}
