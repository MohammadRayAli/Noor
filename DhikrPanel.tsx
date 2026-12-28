import { useEffect, useState } from 'react';
import { fetchSurah, type TranslationId } from '../api';
import { AYATUL_KURSI, DHIKR, GROUP_INFO, type Dhikr, type DhikrGroup } from '../adhkar';
import type { Ayah } from '../types';

interface Props {
  translation: TranslationId;
}

const GROUPS: DhikrGroup[] = ['after-prayer', 'morning-evening', 'before-sleep', 'anytime'];

function Counter({ target }: { target: number }) {
  const [n, setN] = useState(0);
  const done = n >= target;
  return (
    <div className="counter">
      <button
        className={`count-btn ${done ? 'done' : ''}`}
        onClick={() => setN((v) => (v >= target ? 0 : v + 1))}
        aria-label={`Count: ${n} of ${target}. Tap to add one.`}
      >
        {n} / {target}
      </button>
      {n > 0 && (
        <button className="ghost" onClick={() => setN(0)} aria-label="Reset counter">Reset</button>
      )}
    </div>
  );
}

export default function DhikrPanel({ translation }: Props) {
  const [quranCache, setQuranCache] = useState<Record<number, Ayah[]>>({});
  const [error, setError] = useState<string | null>(null);

  // Load every surah used by the guide (Ayatul Kursi, Al-Ikhlas, Al-Falaq, An-Nas).
  useEffect(() => {
    let cancelled = false;
    setError(null);
    const needed = [2, 112, 113, 114];
    Promise.all(needed.map((s) => fetchSurah(s, translation).then((a) => [s, a] as const)))
      .then((pairs) => {
        if (!cancelled) setQuranCache(Object.fromEntries(pairs));
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, [translation]);

  // Ayatul Kursi shows the three lines for ayah 255.
  const kursi = quranCache[AYATUL_KURSI.surah]?.find((a) => a.ayah === AYATUL_KURSI.ayah);

  const quranFor = (d: Dhikr): Ayah[] | undefined => {
    if (!d.quran) return undefined;
    const list = quranCache[d.quran.surah];
    return list?.filter((a) => a.ayah >= d.quran!.from && a.ayah <= d.quran!.to);
  };

  return (
    <section className="dhikr">
      {error && <p className="error">{error}</p>}

      <h2 className="section-title">Ayatul Kursi</h2>
      <article className="ayah feature">
        <p className="muted small-note">{AYATUL_KURSI.virtue}</p>
        {!kursi && !error && <p className="muted">Loading…</p>}
        {kursi && (
          <>
            <p className="arabic" dir="rtl" lang="ar">{kursi.arabic}</p>
            <p className="translit">{kursi.transliteration}</p>
            <p className="translation">{kursi.translation}</p>
          </>
        )}
        <p className="source">Source: {AYATUL_KURSI.source}</p>
      </article>

      <h2 className="section-title">Dhikr guide</h2>
      {GROUPS.map((g) => (
        <div key={g} className="dhikr-group">
          <h3>{GROUP_INFO[g].title}</h3>
          <p className="muted small-note">{GROUP_INFO[g].intro}</p>
          {DHIKR.filter((d) => d.group === g).map((d) => {
            const quranAyahs = quranFor(d);
            return (
              <article key={d.id} className="ayah dhikr-card">
                <div className="ayah-top">
                  <div>
                    <div className="hit-ref">{d.title}</div>
                    <div className="meaning">{d.when}</div>
                  </div>
                  <Counter target={d.count} />
                </div>

                {d.arabic && <p className="arabic" dir="rtl" lang="ar">{d.arabic}</p>}
                {d.transliteration && <p className="translit">{d.transliteration}</p>}
                {d.translation && <p className="translation">{d.translation}</p>}

                {d.quran && !quranAyahs && !error && <p className="muted">Loading…</p>}
                {quranAyahs?.map((a) => (
                  <div key={`${a.surah}:${a.ayah}`} className="quran-ayah">
                    <p className="arabic" dir="rtl" lang="ar">{a.arabic}</p>
                    <p className="translation">{a.translation}</p>
                  </div>
                ))}

                <p className="source">Source: {d.source}</p>
              </article>
            );
          })}
        </div>
      ))}

      <p className="muted small-note">
        This guide is for reminders and encouragement. Please confirm details with a teacher you trust.
      </p>
    </section>
  );
}
