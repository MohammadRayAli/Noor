import { describe, expect, it } from 'vitest';
import {
  NAMAZ_STAGES,
  apiDateString,
  formatCountdown,
  getNextPrayer,
  parsePrayerTime,
  type PrayerTimeEntry,
} from './namaz';

const at = (h: number, m = 0, dayOffset = 0) => {
  const d = new Date(2026, 0, 15 + dayOffset, h, m, 0, 0);
  return d;
};
const entry = (name: string, time: Date): PrayerTimeEntry => ({ name, key: name, time });

describe('parsePrayerTime', () => {
  it('parses HH:MM on the given day', () => {
    expect(parsePrayerTime('05:32', at(0))).toEqual(at(5, 32));
  });
  it('ignores a trailing timezone suffix', () => {
    expect(parsePrayerTime('17:45 (PST)', at(0))).toEqual(at(17, 45));
  });
  it('returns null for unparseable values', () => {
    expect(parsePrayerTime('—', at(0))).toBeNull();
    expect(parsePrayerTime('25:99', at(0))).toBeNull();
  });
});

describe('getNextPrayer', () => {
  const entries = [entry('Fajr', at(5, 30)), entry('Dhuhr', at(12, 15)), entry('Maghrib', at(17, 45))];
  it('returns the next upcoming prayer', () => {
    expect(getNextPrayer(entries, at(13))?.name).toBe('Maghrib');
    expect(getNextPrayer(entries, at(5))?.name).toBe('Fajr');
  });
  it('returns undefined after the last prayer of the list', () => {
    expect(getNextPrayer(entries, at(18))).toBeUndefined();
  });
  it('rolls over to tomorrow’s first entry when tomorrow is included', () => {
    const withTomorrow = [...entries, entry('Fajr', at(5, 31, 1))];
    expect(getNextPrayer(withTomorrow, at(18))?.name).toBe('Fajr');
  });
});

describe('formatCountdown', () => {
  it('formats hours and zero-padded minutes/seconds', () => {
    expect(formatCountdown(3_661_000)).toBe('1:01:01');
    expect(formatCountdown(61_000)).toBe('0:01:01');
  });
  it('clamps negative durations to zero', () => {
    expect(formatCountdown(-5000)).toBe('0:00:00');
  });
});

describe('apiDateString', () => {
  it('formats DD-MM-YYYY with padding', () => {
    expect(apiDateString(new Date(2026, 0, 5))).toBe('05-01-2026');
    expect(apiDateString(new Date(2026, 11, 25))).toBe('25-12-2026');
  });
});

describe('NAMAZ_STAGES', () => {
  it('has a title for every stage', () => {
    expect(NAMAZ_STAGES.length).toBeGreaterThan(10);
    for (const s of NAMAZ_STAGES) expect(s.title.length).toBeGreaterThan(0);
  });
  it('gives Arabic + transliteration + translation together, or loads Al-Fatiha', () => {
    for (const s of NAMAZ_STAGES) {
      if (s.fatiha) continue;
      if (s.arabic) {
        expect(s.transliteration, s.title).toBeTruthy();
        expect(s.translation, s.title).toBeTruthy();
      }
    }
    expect(NAMAZ_STAGES.some((s) => s.fatiha)).toBe(true);
  });
  it('includes the essential stages in order', () => {
    const titles = NAMAZ_STAGES.map((s) => s.title);
    const idx = (frag: string) => titles.findIndex((t) => t.includes(frag));
    expect(idx('Takbir')).toBeGreaterThanOrEqual(0);
    expect(idx('Al-Fatiha')).toBeGreaterThan(idx('Takbir'));
    expect(idx('Ruku')).toBeGreaterThan(idx('Al-Fatiha'));
    expect(idx('Tashahhud')).toBeGreaterThan(idx('Ruku‘'));
    expect(idx('Tasleem')).toBeGreaterThan(idx('Tashahhud'));
  });
});
