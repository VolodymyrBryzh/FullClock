import { beforeEach, describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS,
  LEGACY_KEYS,
  SETTINGS_KEY,
  loadSettings,
  sanitizeSettings,
  saveSettings,
} from './settings.ts';

describe('sanitizeSettings', () => {
  it('returns defaults for invalid input', () => {
    expect(sanitizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings('nonsense')).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps valid values', () => {
    const settings = sanitizeSettings({
      ...DEFAULT_SETTINGS,
      is12Hour: true,
      showSeconds: true,
      theme: 'amber',
      brightness: 0.6,
    });

    expect(settings.is12Hour).toBe(true);
    expect(settings.showSeconds).toBe(true);
    expect(settings.theme).toBe('amber');
    expect(settings.brightness).toBe(0.6);
  });

  it('clamps brightness into the supported range', () => {
    expect(sanitizeSettings({ brightness: 5 }).brightness).toBe(1);
    expect(sanitizeSettings({ brightness: 0.01 }).brightness).toBe(0.2);
  });

  it('falls back for unknown themes and wrong types', () => {
    const settings = sanitizeSettings({
      theme: 'neon',
      is12Hour: 'yes',
      showDate: 1,
      brightness: Number.NaN,
    });

    expect(settings.theme).toBe('white');
    expect(settings.is12Hour).toBe(false);
    expect(settings.showDate).toBe(false);
    expect(settings.brightness).toBe(1);
  });
});

describe('loadSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns defaults when storage is empty', () => {
    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('migrates the legacy separate keys and removes them', () => {
    localStorage.setItem(LEGACY_KEYS.is12Hour, 'true');
    localStorage.setItem(LEGACY_KEYS.showSeconds, 'false');

    const settings = loadSettings();

    expect(settings.is12Hour).toBe(true);
    expect(settings.showSeconds).toBe(false);
    expect(localStorage.getItem(LEGACY_KEYS.is12Hour)).toBeNull();
    expect(localStorage.getItem(LEGACY_KEYS.showSeconds)).toBeNull();
    expect(localStorage.getItem(SETTINGS_KEY)).not.toBeNull();
  });

  it('round-trips saved settings', () => {
    const settings = { ...DEFAULT_SETTINGS, showDate: true, theme: 'green' as const };
    saveSettings(settings);

    expect(loadSettings()).toEqual(settings);
  });

  it('survives malformed JSON', () => {
    localStorage.setItem(SETTINGS_KEY, '{broken');

    expect(loadSettings()).toEqual(DEFAULT_SETTINGS);
  });
});
