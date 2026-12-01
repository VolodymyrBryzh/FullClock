import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAutoHide } from './useAutoHide.ts';

describe('useAutoHide', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('hides controls after the timeout and reveals them on activity', () => {
    const { result } = renderHook(() => useAutoHide(3000));

    expect(result.current.controlsVisible).toBe(true);

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(result.current.controlsVisible).toBe(false);

    act(() => {
      window.dispatchEvent(new Event('mousemove'));
    });
    expect(result.current.controlsVisible).toBe(true);
  });

  it('stays visible while disabled', () => {
    const { result } = renderHook(() => useAutoHide(1000, false));

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(result.current.controlsVisible).toBe(true);
  });
});
