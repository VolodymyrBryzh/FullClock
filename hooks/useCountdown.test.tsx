import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCountdown } from './useCountdown.ts';

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 0, 1, 10, 0, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts down, finishes once and calls onFinish', () => {
    const onFinish = vi.fn();
    const { result } = renderHook(() => useCountdown(3000, onFinish));

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.remainingMs).toBe(2000);
    expect(result.current.isRunning).toBe(true);

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(result.current.remainingMs).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isFinished).toBe(true);
    expect(onFinish).toHaveBeenCalledTimes(1);

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('freezes the remaining time while paused', () => {
    const { result } = renderHook(() => useCountdown(60_000));

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    act(() => result.current.pause());

    const paused = result.current.remainingMs;
    expect(paused).toBe(55_000);
    expect(result.current.isPaused).toBe(true);

    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(result.current.remainingMs).toBe(paused);
    expect(result.current.isRunning).toBe(false);

    act(() => result.current.start());
    expect(result.current.isPaused).toBe(false);
    expect(result.current.isRunning).toBe(true);
  });

  it('adds minutes to a running timer and resets to the default', () => {
    const { result } = renderHook(() => useCountdown(60_000));

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current.remainingMs).toBe(30_000);

    act(() => result.current.addMinutes(1));
    expect(result.current.remainingMs).toBe(90_000);

    act(() => result.current.reset());
    expect(result.current.remainingMs).toBe(60_000);
    expect(result.current.isRunning).toBe(false);
  });

  it('restarts from the full duration after finishing', () => {
    const { result } = renderHook(() => useCountdown(1000));

    act(() => result.current.start());
    act(() => {
      vi.advanceTimersByTime(1200);
    });
    expect(result.current.isFinished).toBe(true);

    act(() => result.current.start());
    expect(result.current.remainingMs).toBe(1000);
    expect(result.current.isRunning).toBe(true);
  });

  it('exposes the absolute end time only while the timer is running', () => {
    const { result } = renderHook(() => useCountdown(60_000));
    expect(result.current.endsAt).toBeNull();

    act(() => result.current.start());
    const startedAt = Date.now() + 60_000;
    expect(result.current.endsAt).toBe(startedAt);

    act(() => {
      vi.advanceTimersByTime(30_000);
    });
    expect(result.current.endsAt).toBe(startedAt);

    act(() => result.current.addMinutes(1));
    expect(result.current.endsAt).toBe(Date.now() + 90_000);

    act(() => result.current.pause());
    expect(result.current.endsAt).toBeNull();

    act(() => result.current.reset());
    expect(result.current.endsAt).toBeNull();
  });

  it('sets a preset duration and starts the countdown immediately', () => {
    const { result } = renderHook(() => useCountdown(5 * 60_000));

    act(() => result.current.setMinutes(10, true));
    expect(result.current.durationMs).toBe(10 * 60_000);
    expect(result.current.remainingMs).toBe(10 * 60_000);
    expect(result.current.isRunning).toBe(true);

    act(() => result.current.pause());
    expect(result.current.isPaused).toBe(true);

    act(() => result.current.reset());
    expect(result.current.remainingMs).toBe(10 * 60_000);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isPaused).toBe(false);
  });

  it('changes the duration with ± minutes while the timer is idle', () => {
    const { result } = renderHook(() => useCountdown(5 * 60_000));

    act(() => result.current.addMinutes(-1));
    expect(result.current.remainingMs).toBe(4 * 60_000);
    expect(result.current.durationMs).toBe(4 * 60_000);

    act(() => result.current.reset());
    expect(result.current.remainingMs).toBe(4 * 60_000);
  });
});
