import { useEffect, useState } from 'react';
import { fetchSurah, TRANSLATIONS, type TranslationId } from '../api';
import { isReadingBookmarkAt } from '../bookmarks';
import type { Ayah, ReadingBookmark, SurahInfo } from '../types';
import { BookmarkIcon } from './Icons';
import type { TextSize } from '../storage';

interface Props {
  info: SurahInfo;
  translation: TranslationId;
  textSize: TextSize;
  bookmarks: string[];
  onToggleBookmark: (key: string) => void;
  readingBookmark: ReadingBookmark | null;
  onSetReadingBookmark: (ref: ReadingBookmark | null) => void;
  onBack: () => void;
  onNavigate: (surah: number) => void;
  canPrev: boolean;
  canNext: boolean;
  onChangeTranslation: (t: TranslationId) => void;
  onChangeTextSize: (s: TextSize) => void;
  highlightAyah?: number;
}

export default function SurahReader(props: Props) {
  const { info, translation, textSize, bookmarks, onToggleBookmark, readingBookmark, onSetReadingBookmark, onBack, onNavigate, canPrev, canNext } = props;
  const [ayahs, setAyahs] = useState<Ayah[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  // The ayah nearest the top of the screen — what the header Bookmark button marks.
  const [currentAyah, setCurrentAyah] = useState(props.highlightAyah ?? 1);

  useEffect(() => {
    let cancelled = false;
    setAyahs(null);
    setError(null);
    fetchSurah(info.number, translation)
      .then((data) => !cancelled && setAyahs(data))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [info.number, translation]);

  useEffect(() => {
    if (!ayahs) return;
    const target = props.highlightAyah
      ? document.getElementById(`ayah-${info.number}-${props.highlightAyah}`)
      : null;
    if (target) target.scrollIntoView({ block: 'center' });
    else window.scrollTo({ top: 0 });
  }, [ayahs, info.number, props.highlightAyah]);

  // Track the ayah currently in view (band just below the sticky header) so the
  // header Bookmark button always knows where the reader has reached.
  useEffect(() => {
    if (!ayahs) return;
    setCurrentAyah(props.highlightAyah ?? 1);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const n = Number(e.target.getAttribute('data-ayah'));
            if (Number.isFinite(n) && n > 0) setCurrentAyah(n);
          }
        }
      },
      { rootMargin: '-90px 0px -55% 0px', threshold: 0 }
    );
    document.querySelectorAll('[data-ayah]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ayahs, info.number, props.highlightAyah]);

  const currentIsBookmarked = isReadingBookmarkAt(readingBookmark, info.number, currentAyah);
  const toggleReadingBookmark = (ayah: number) =>
    onSetReadingBookmark(isReadingBookmarkAt(readingBookmark, info.number, ayah) ? null : { surah: info.number, ayah });

  return (
    <section className="reader">
      <header className="reader-header">
        <button className="ghost" onClick={onBack} aria-label="Back to surah list">← Surahs</button>
        <div className="title">
          <div className="en">{info.number}. {info.englishName}</div>
          <div className="meaning">{info.englishNameTranslation} · {info.numberOfAyahs} ayahs</div>
        </div>
        <div className="header-actions">
          <button
            className={`header-bookmark-btn ${currentIsBookmarked ? 'on' : ''}`}
            onClick={() => toggleReadingBookmark(currentAyah)}
            aria-pressed={currentIsBookmarked}
            aria-label={
              currentIsBookmarked
                ? `Remove reading bookmark at ayah ${currentAyah}`
                : `Bookmark my place at ayah ${currentAyah}`
            }
            title={currentIsBookmarked ? `Bookmarked — Ayah ${currentAyah}` : `Bookmark at Ayah ${currentAyah}`}
          >
            <BookmarkIcon size={20} />
          </button>
          <button className="ghost" onClick={() => setShowSettings((v) => !v)} aria-expanded={showSettings}>Aa</button>
        </div>
      </header>

      {readingBookmark && ayahs && (
        <div className="reading-bookmark-strip" role="status">
          <span>
            🔖{' '}
            {readingBookmark.surah === info.number
              ? `Bookmarked at Ayah ${readingBookmark.ayah}`
              : `Bookmarked — Surah ${readingBookmark.surah}, Ayah ${readingBookmark.ayah}`}
          </span>
          <button className="ghost" onClick={() => onSetReadingBookmark(null)} aria-label="Clear reading bookmark">
            Clear
          </button>
        </div>
      )}

      {showSettings && (
        <div className="settings">
          <label>
            English translation
            <select value={translation} onChange={(e) => props.onChangeTranslation(e.target.value as TranslationId)}>
              {TRANSLATIONS.map((t) => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </label>
          <label>
            Text size
            <select value={textSize} onChange={(e) => props.onChangeTextSize(e.target.value as TextSize)}>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
          </label>
        </div>
      )}

      {info.number !== 9 && info.number !== 1 && (
        <p className="bismillah ar" dir="rtl">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>
      )}

      {!ayahs && !error && <p className="muted">Loading…</p>}
      {error && <p className="error">{error}</p>}

      <div className={`ayahs size-${textSize}`}>
        {ayahs?.map((a) => {
          const key = `${a.surah}:${a.ayah}`;
          const saved = bookmarks.includes(key);
          return (
            <article key={key} id={`ayah-${a.surah}-${a.ayah}`} data-ayah={a.ayah} className="ayah">
              <div className="ayah-top">
                <span className="ayah-num">{a.ayah}</span>
                <span className="ayah-actions">
                  <button
                    className={`ayah-ribbon ${isReadingBookmarkAt(readingBookmark, a.surah, a.ayah) ? 'on' : ''}`}
                    onClick={() => toggleReadingBookmark(a.ayah)}
                    aria-pressed={isReadingBookmarkAt(readingBookmark, a.surah, a.ayah)}
                    aria-label={
                      isReadingBookmarkAt(readingBookmark, a.surah, a.ayah)
                        ? `Remove reading bookmark at ayah ${a.ayah}`
                        : `Bookmark my place at ayah ${a.ayah}`
                    }
                    title="Bookmark my place here"
                  >
                    <BookmarkIcon size={16} />
                  </button>
                  <button
                    className={`bookmark ${saved ? 'on' : ''}`}
                    onClick={() => onToggleBookmark(key)}
                    aria-pressed={saved}
                    aria-label={saved ? `Remove saved ayah ${a.ayah} from Saved` : `Save ayah ${a.ayah} to Saved`}
                  >
                    {saved ? '★ Saved' : '☆ Save'}
                  </button>
                </span>
              </div>
              <p className="arabic" dir="rtl" lang="ar">{a.arabic}</p>
              <p className="translit">{a.transliteration}</p>
              <p className="translation">{a.translation}</p>
            </article>
          );
        })}
      </div>

      <nav className="pager">
        <button onClick={() => onNavigate(info.number - 1)} disabled={!canPrev}>← Previous surah</button>
        <button onClick={() => onNavigate(info.number + 1)} disabled={!canNext}>Next surah →</button>
      </nav>
    </section>
  );
}
