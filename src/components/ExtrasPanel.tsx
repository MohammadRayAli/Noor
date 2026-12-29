import type { TranslationId } from '../api';
import NamazPanel from './NamazPanel';
import NamazStages from './NamazStages';
import type { PrayerLocation } from '../storage';

interface Props {
  translation: TranslationId;
  prayerLocation: PrayerLocation | null;
  onPrayerLocationChange: (loc: PrayerLocation) => void;
  prayerMethod: number;
  onPrayerMethodChange: (method: number) => void;
}

/** "Extra's" — a home for extras beyond reading and dhikr. Namaz lives here for now. */
export default function ExtrasPanel({
  translation,
  prayerLocation,
  onPrayerLocationChange,
  prayerMethod,
  onPrayerMethodChange,
}: Props) {
  return (
    <section className="extras">
      <p className="muted small-note extras-intro">
        Extra tools to go with your reading — prayer times and guides first.
      </p>
      <NamazPanel
        location={prayerLocation}
        onLocationChange={onPrayerLocationChange}
        method={prayerMethod}
        onMethodChange={onPrayerMethodChange}
      />
      <NamazStages translation={translation} />
    </section>
  );
}
