import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fetchPrayerTimes, type PrayerDay } from '../api';
import {
  DISPLAY_PRAYER_KEYS,
  OBLIGATORY_PRAYERS,
  PRAYER_GUIDES,
  PRAYER_METHODS,
  PRAYER_STEPS,
  formatCountdown,
  getNextPrayer,
  prayerMethodLabel,
  type PrayerTimeEntry,
} from '../namaz';
import type { PrayerLocation } from '../storage';

interface Props {
  location: PrayerLocation | null;
  onLocationChange: (loc: PrayerLocation) => void;
  method: number;
  onMethodChange: (method: number) => void;
}

const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export default function NamazPanel({ location, onLocationChange, method, onMethodChange }: Props) {
  const [now, setNow] = useState(() => new Date());
  const [today, setToday] = useState<PrayerDay | null>(null);
  const [tomorrow, setTomorrow] = useState<PrayerTimeEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const askedRef = useRef(false);

  const lat = location?.lat;
  const lng = location?.lng;
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  // Tick every second for the countdown (and to roll over at midnight).
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const requestLocation = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setError('This browser cannot share your location, so prayer times cannot be calculated automatically.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        onLocationChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      (err) => {
        setLocating(false);
        setError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Allow location access for this site in your browser settings, then try again.'
            : 'Your location could not be read. Check the connection / location settings and try again.'
        );
      },
      { timeout: 15000, maximumAge: 600000 }
    );
  }, [onLocationChange]);

  // Ask for the location automatically the first time this panel opens.
  useEffect(() => {
    if (!location && !askedRef.current) {
      askedRef.current = true;
      requestLocation();
    }
  }, [location, requestLocation]);

  // Fetch today's times (+ tomorrow's first prayers, so "next" works after Isha).
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    let cancelled = false;
    setLoading(true);
    const todayDate = new Date();
    const tomorrowDate = new Date(todayDate);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);
    Promise.allSettled([
      fetchPrayerTimes(lat, lng, todayDate, method),
      fetchPrayerTimes(lat, lng, tomorrowDate, method),
    ]).then(([todayRes, tomorrowRes]) => {
      if (cancelled) return;
      setLoading(false);
      if (todayRes.status === 'fulfilled') {
        setToday(todayRes.value);
        setError(null);
      } else {
        setToday(null);
        setError(todayRes.reason instanceof Error ? todayRes.reason.message : 'Prayer times could not be loaded.');
      }
      setTomorrow(
        tomorrowRes.status === 'fulfilled'
          ? tomorrowRes.value.entries.filter((e) => (OBLIGATORY_PRAYERS as readonly string[]).includes(e.key))
          : []
      );
    });
    return () => {
      cancelled = true;
    };
  }, [lat, lng, method, dayKey]);

  /** Today's display entries (Fajr…Isha incl. Sunrise), in display order. */
  const displayEntries = useMemo(() => {
    if (!today) return [];
    const byKey = new Map(today.entries.map((e) => [e.key, e]));
    return DISPLAY_PRAYER_KEYS.map((k) => byKey.get(k)).filter((e): e is PrayerTimeEntry => !!e);
  }, [today]);

  const nextCandidates = useMemo(
    () => [
      ...displayEntries.filter((e) => (OBLIGATORY_PRAYERS as readonly string[]).includes(e.key)),
      ...tomorrow,
    ],
    [displayEntries, tomorrow]
  );
  const next = getNextPrayer(nextCandidates, now);
  const nextKey = next ? `${next.key}@${next.time.getTime()}` : null;

  return (
    <section className="namaz">
      <h2 className="section-title">Namaz — prayer times</h2>

      {locating && <p className="muted">Getting your location… your browser will ask for permission.</p>}
      {loading && !today && <p className="muted">Loading prayer times…</p>}
      {error && (
        <div className="prayer-error">
          <p className="error">{error}</p>
          <button onClick={requestLocation} disabled={locating}>
            {location ? 'Try again' : 'Use my location'}
          </button>
        </div>
      )}

      {today && displayEntries.length > 0 && (
        <>
          {next ? (
            <article className="prayer-next" key={nextKey}>
              <div className="prayer-next-label">Next prayer</div>
              <div className="prayer-next-name">{next.name}</div>
              <div className="prayer-next-time">
                {formatTime(next.time)}
                <span className="prayer-countdown"> in {formatCountdown(next.time.getTime() - now.getTime())}</span>
              </div>
              {today.hijri && <div className="prayer-hijri">{today.hijri} AH</div>}
            </article>
          ) : (
            <p className="muted">All of today’s prayers have passed. Tomorrow’s times will appear after midnight.</p>
          )}

          <ul className="prayer-list">
            {displayEntries.map((e) => {
              const isNext = next !== undefined && e.key === next.key && e.time.getTime() === next.time.getTime();
              const isPast = e.time.getTime() <= now.getTime();
              return (
                <li key={e.key} className={isNext ? 'next' : isPast ? 'past' : ''}>
                  <span className="prayer-name">
                    {e.name}
                    {e.key === 'Sunrise' && <span className="muted prayer-sunrise-note"> · end of Fajr</span>}
                  </span>
                  <span className="prayer-time">{formatTime(e.time)}</span>
                </li>
              );
            })}
          </ul>

          <div className="settings prayer-method">
            <label>
              <span>Calculation method</span>
              <select
                value={method}
                onChange={(ev) => onMethodChange(Number(ev.target.value))}
                aria-label="Prayer time calculation method"
              >
                {PRAYER_METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="muted small-note">
            Times for your location, {prayerMethodLabel(method)}.{' '}
            <button className="ghost" onClick={requestLocation} disabled={locating}>
              Update location
            </button>
          </p>
        </>
      )}

      <h2 className="section-title">Namaz guide</h2>
      <p className="muted small-note">
        Rak‘ahs (units) prayed for each of the five daily prayers, and a short simplified sequence.
      </p>

      {PRAYER_GUIDES.map((g) => (
        <article key={g.name} className="ayah prayer-guide-card">
          <div className="ayah-top">
            <div className="hit-ref">{g.name}</div>
            <div className="meaning">{g.total}</div>
          </div>
          <div className="rakah-chips">
            {g.parts.map((p, i) => (
              <span key={i} className={`rakah-chip kind-${p.kind.toLowerCase()}`}>
                {p.count} {p.kind}
              </span>
            ))}
          </div>
          <p className="translation prayer-note">{g.note}</p>
        </article>
      ))}

      <h3 className="prayer-steps-title">How to pray — step by step</h3>
      <ol className="prayer-steps">
        {PRAYER_STEPS.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>

      <p className="muted small-note">
        This guide is a simplified reminder. Details can differ between schools of thought — please confirm with a
        teacher or scholar you trust.
      </p>
    </section>
  );
}
