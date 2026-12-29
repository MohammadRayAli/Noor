import { useEffect, useState } from 'react';
import { fetchSurah, type TranslationId } from '../api';
import { NAMAZ_STAGES } from '../namaz';
import type { Ayah } from '../types';

interface Props {
  translation: TranslationId;
}

/**
 * "Namaz in stages": one prayer walked through stage by stage, each stage in
 * the reader's three-line format (Arabic, transliteration, translation).
 * Al-Fatiha is fetched live from the Quran API so it follows the translation
 * chosen in the reader.
 */
export default function NamazStages({ translation }: Props) {
  const [fatiha, setFatiha] = useState<Ayah[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetchSurah(1, translation)
      .then((a) => !cancelled && setFatiha(a))
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [translation]);

  return (
    <section className="namaz-stages">
      <h2 className="section-title">Namaz in stages</h2>
      <p className="muted small-note">
        One prayer, stage by stage — Arabic first, then transliteration (how to say it), then the English meaning.
      </p>

      {NAMAZ_STAGES.map((s, i) => (
        <article key={s.title} className="ayah stage-card">
          <div className="ayah-top">
            <span className="ayah-num">{i + 1}</span>
            <div className="hit-ref stage-title">{s.title}</div>
          </div>

          {s.fatiha && (
            <>
              {!fatiha && !error && <p className="muted">Loading Al-Fatiha…</p>}
              {error && <p className="error">{error}</p>}
              {fatiha?.map((a) => (
                <div key={a.ayah} className="stage-fatiha-ayah">
                  <p className="arabic stage-arabic" dir="rtl" lang="ar">{a.arabic}</p>
                  <p className="translit">{a.transliteration}</p>
                  <p className="translation">{a.translation}</p>
                </div>
              ))}
            </>
          )}

          {s.arabic && (
            <>
              <p className="arabic stage-arabic" dir="rtl" lang="ar">{s.arabic}</p>
              <p className="translit">{s.transliteration}</p>
              <p className="translation">{s.translation}</p>
            </>
          )}

          {s.note && <p className="muted small-note stage-note">{s.note}</p>}
        </article>
      ))}

      <p className="muted small-note">
        A teaching aid in the same simplified style as the guides above — wording and details can differ between
        schools. Please learn the mechanics with a teacher or trusted scholar.
      </p>
    </section>
  );
}
