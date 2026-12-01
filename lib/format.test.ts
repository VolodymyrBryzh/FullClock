import { describe, expect, it } from 'vitest';
import {
  clockFontSizeCss,
  formatClock,
  formatCountdown,
  formatDate,
  getClockFontSize,
  getClockParts,
} from './format.ts';

describe('getClockParts', () => {
  const afternoon = new Date(2026, 11, 1, 15, 4, 5);

  it('formats 24-hour time', () => {
    expect(getClockParts(afternoon, false)).toEqual({
      hours: '15',
      minutes: '04',
      seconds: '05',
      suffix: '',
    });
  });

  it('formats 12-hour time with the PM suffix', () => {
    expect(getClockParts(afternoon, true)).toEqual({
      hours: '03',
      minutes: '04',
      seconds: '05',
      suffix: 'пп',
    });
  });

  it('shows midnight as 12 AM', () => {
    const midnight = new Date(2026, 0, 1, 0, 0, 0);
    expect(getClockParts(midnight, true)).toMatchObject({ hours: '12', suffix: 'дп' });
  });

  it('shows noon as 12 PM', () => {
    const noon = new Date(2026, 0, 1, 12, 0, 0);
    expect(getClockParts(noon, true)).toMatchObject({ hours: '12', suffix: 'пп' });
  });
});

describe('formatClock', () => {
  const time = new Date(2026, 0, 1, 9, 5, 7);

  it('omits seconds when they are hidden', () => {
    expect(formatClock(time, false, false)).toBe('09:05');
  });

  it('includes seconds and the suffix when enabled', () => {
    expect(formatClock(time, true, true)).toBe('09:05:07 дп');
  });
});

describe('formatCountdown', () => {
  it('formats minutes and seconds', () => {
    expect(formatCountdown(65_000)).toBe('01:05');
  });

  it('formats hours when the timer is longer than an hour', () => {
    expect(formatCountdown(3_725_000)).toBe('1:02:05');
  });

  it('rounds partial seconds up', () => {
    expect(formatCountdown(59_200)).toBe('01:00');
  });

  it('never goes below zero', () => {
    expect(formatCountdown(-5_000)).toBe('00:00');
    expect(formatCountdown(0)).toBe('00:00');
  });
});

describe('formatDate', () => {
  it('returns a capitalised Ukrainian date', () => {
    const formatted = formatDate(new Date(2026, 11, 1, 12, 0, 0));
    expect(formatted).toMatch(/^Вівторок/);
    expect(formatted).toContain('1 грудня');
  });
});

describe('clock font size', () => {
  it('uses a smaller font when more characters are visible', () => {
    const plain = getClockFontSize(false, false);
    const withSeconds = getClockFontSize(false, true);
    const withSecondsAndSuffix = getClockFontSize(true, true);

    expect(plain.widthVw).toBeGreaterThan(withSeconds.widthVw);
    expect(withSeconds.widthVw).toBeGreaterThan(withSecondsAndSuffix.widthVw);
  });

  it('caps the size by viewport height as well as width', () => {
    expect(clockFontSizeCss(getClockFontSize(false, false))).toBe('min(26vw, 46vh)');
  });
});
