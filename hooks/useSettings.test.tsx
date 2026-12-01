import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { SETTINGS_KEY, loadSettings } from '../lib/settings.ts';
import { useSettings } from './useSettings.ts';

describe('useSettings', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists changes to localStorage', () => {
    const { result } = renderHook(() => useSettings());
    const [, update] = result.current;

    act(() => {
      update({ theme: 'amber', showSeconds: true });
    });

    expect(result.current[0].theme).toBe('amber');
    expect(result.current[0].showSeconds).toBe(true);

    const stored = localStorage.getItem(SETTINGS_KEY);
    expect(stored).not.toBeNull();
    expect(JSON.parse(stored ?? '{}')).toMatchObject({ theme: 'amber', showSeconds: true });
  });

  it('sanitises out-of-range values', () => {
    const { result } = renderHook(() => useSettings());
    const [, update] = result.current;

    act(() => {
      update({ brightness: 5 });
    });

    expect(result.current[0].brightness).toBe(1);
    expect(loadSettings().brightness).toBe(1);
  });

  it('syncs settings from another tab via the storage event', () => {
    const { result } = renderHook(() => useSettings());

    act(() => {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ ...loadSettings(), theme: 'green', showDate: true }),
      );
      window.dispatchEvent(new StorageEvent('storage', { key: SETTINGS_KEY }));
    });

    expect(result.current[0].theme).toBe('green');
    expect(result.current[0].showDate).toBe(true);
  });
});

afterEach(() => {
  localStorage.clear();
});
