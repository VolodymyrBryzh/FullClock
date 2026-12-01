import { useCallback, useEffect, useRef, useState } from 'react';

export interface CountdownControls {
  remainingMs: number;
  isRunning: boolean;
  isFinished: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
  addMinutes: (minutes: number) => void;
}

const MAX_DURATION_MS = 24 * 60 * 60 * 1000;

/**
 * Зворотний відлік на основі абсолютного часу завершення, а не кількості
 * тіків. Тому після сну пристрою чи фонової вкладки таймер не «відстає».
 */
export function useCountdown(initialDurationMs: number, onFinish?: () => void): CountdownControls {
  const [remainingMs, setRemainingMs] = useState(initialDurationMs);
  const [isRunning, setIsRunning] = useState(false);
  const endsAtRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const start = useCallback((): void => {
    if (isRunning) return;

    const base = remainingMs > 0 ? remainingMs : initialDurationMs;
    endsAtRef.current = Date.now() + base;
    setRemainingMs(base);
    setIsRunning(true);
  }, [initialDurationMs, isRunning, remainingMs]);

  const pause = useCallback((): void => {
    if (!isRunning) return;

    const endsAt = endsAtRef.current;
    if (endsAt !== null) {
      setRemainingMs(Math.max(0, endsAt - Date.now()));
    }
    endsAtRef.current = null;
    setIsRunning(false);
  }, [isRunning]);

  const reset = useCallback((): void => {
    endsAtRef.current = null;
    setIsRunning(false);
    setRemainingMs(initialDurationMs);
  }, [initialDurationMs]);

  const addMinutes = useCallback(
    (minutes: number): void => {
      const delta = minutes * 60_000;
      const next = Math.min(MAX_DURATION_MS, Math.max(0, remainingMs + delta));

      setRemainingMs(next);
      if (isRunning) {
        endsAtRef.current = Date.now() + next;
      }
    },
    [isRunning, remainingMs],
  );

  useEffect(() => {
    if (!isRunning) return;

    let disposed = false;

    const finish = (): void => {
      if (disposed) return;
      disposed = true;
      endsAtRef.current = null;
      setRemainingMs(0);
      setIsRunning(false);
      onFinishRef.current?.();
    };

    const update = (): void => {
      if (disposed || endsAtRef.current === null) return;

      const left = endsAtRef.current - Date.now();
      if (left <= 0) {
        finish();
        return;
      }
      setRemainingMs(left);
    };

    const intervalId = window.setInterval(update, 200);

    const handleVisibility = (): void => {
      if (document.visibilityState === 'visible') update();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    update();

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isRunning]);

  return {
    remainingMs,
    isRunning,
    isFinished: remainingMs === 0 && !isRunning,
    start,
    pause,
    reset,
    addMinutes,
  };
}
