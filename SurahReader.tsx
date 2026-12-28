import { useEffect, useState } from 'react';
import { fetchSurah, TRANSLATIONS, type TranslationId } from '../api';
import type { Ayah, SurahInfo } from '../types';
import type { TextSize } from '../storage';

interface Props {
  info: SurahInfo;
  translation: TranslationId;
  textSize: TextSize;
  bookmarks: string[];
  onToggleBookmark: (key: string) => void;
  onBack: () => void;
  onNavigate: (surah: number) => void;
  canPrev: boolean;
  canNext: boolean;
  onChangeTranslation: (t: TranslationId) => void;
  onChangeTextSize: (s: TextSize) => void;
  highlightAyah?: number;
}

export default function SurahReader(props: Props) {
  const { info, translation, textSize, bookmarks, onToggleBookmark, onBack, onNavigate, canPrev, canNext } = props;
  const [ayahs, setAyahs] = useState<Ayah[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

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

  return (
    <section className="reader">
      <header className="reader-header">
        <button className="ghost" onClick={onBack} aria-label="Back to surah list">← Surahs</button>
        <div className="title">
          <div className="en">{info.number}. {info.englishName}</div>
          <div className="meaning">{info.englishNameTranslation} · {info.numberOfAyahs} ayahs</div>
        </div>
        <button className="ghost" onClick={() => setShowSettings((v) => !v)} aria-expanded={showSettings}>Aa</button>
      </header>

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
            <article key={key} id={`ayah-${a.surah}-${a.ayah}`} className="ayah">
              <div className="ayah-top">
                <span className="ayah-num">{a.ayah}</span>
                <button
                  className={`bookmark ${saved ? 'on' : ''}`}
                  onClick={() => onToggleBookmark(key)}
                  aria-pressed={saved}
                  aria-label={saved ? `Remove bookmark for ayah ${a.ayah}` : `Bookmark ayah ${a.ayah}`}
                >
                  {saved ? '★ Saved' : '☆ Save'}
                </button>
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
