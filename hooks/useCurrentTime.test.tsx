import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCurrentTime } from './useCurrentTime.ts';

describe('useCurrentTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 10, 0, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('ticks on every second when precision is seconds', () => {
    const { result } = renderHook(() => useCurrentTime('seconds'));

    expect(result.current.getSeconds()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.getSeconds()).toBe(1);
  });

  it('ticks only on the minute boundary when precision is minutes', () => {
    const { result } = renderHook(() => useCurrentTime('minutes'));

    act(() => {
      vi.advanceTimersByTime(59_999);
    });
    expect(result.current.getMinutes()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.getMinutes()).toBe(1);
  });

  it('stops ticking when precision is off', () => {
    const { result } = renderHook(() => useCurrentTime('off'));
    const initial = result.current.getTime();

    act(() => {
      vi.advanceTimersByTime(5_000);
    });

    expect(result.current.getTime()).toBe(initial);
  });
});
