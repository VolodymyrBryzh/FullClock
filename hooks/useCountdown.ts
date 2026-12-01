import { useCallback, useEffect, useRef, useState } from 'react';

export interface CountdownControls {
  remainingMs: number;
  /** Обрана тривалість таймера; скидання повертає саме її. */
  durationMs: number;
  /** Абсолютний час завершення (ms since epoch); null, коли таймер не йде. */
  endsAt: number | null;
  isRunning: boolean;
  isPaused: boolean;
  isFinished: boolean;
  start: () => void;
  pause: () => void;
  reset: () => void;
  addMinutes: (minutes: number) => void;
  /** Встановлює нову тривалість; за потреби одразу запускає відлік. */
  setMinutes: (minutes: number, autoStart?: boolean) => void;
}

const MAX_DURATION_MS = 24 * 60 * 60 * 1000;

const clampDuration = (ms: number): number => Math.min(MAX_DURATION_MS, Math.max(0, ms));

/**
 * Зворотний відлік на основі абсолютного часу завершення, а не кількості
 * тіків. Тому після сну пристрою чи фонової вкладки таймер не «відстає».
 */
export function useCountdown(initialDurationMs: number, onFinish?: () => void): CountdownControls {
  const [durationMs, setDurationMs] = useState(initialDurationMs);
  const [remainingMs, setRemainingMs] = useState(initialDurationMs);
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const endsAtRef = useRef<number | null>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const start = useCallback((): void => {
    if (isRunning) return;

    const base = remainingMs > 0 ? remainingMs : durationMs;
    if (base === 0) return;

    const nextEndsAt = Date.now() + base;
    endsAtRef.current = nextEndsAt;
    setEndsAt(nextEndsAt);
    setRemainingMs(base);
    setIsPaused(false);
    setIsRunning(true);
  }, [durationMs, isRunning, remainingMs]);

  const pause = useCallback((): void => {
    if (!isRunning) return;

    const endsAt = endsAtRef.current;
    if (endsAt !== null) {
      setRemainingMs(Math.max(0, endsAt - Date.now()));
    }
    endsAtRef.current = null;
    setEndsAt(null);
    setIsPaused(true);
    setIsRunning(false);
  }, [isRunning]);

  const reset = useCallback((): void => {
    endsAtRef.current = null;
    setEndsAt(null);
    setIsPaused(false);
    setIsRunning(false);
    setRemainingMs(durationMs);
  }, [durationMs]);

  const addMinutes = useCallback(
    (minutes: number): void => {
      const delta = minutes * 60_000;
      const next = clampDuration(remainingMs + delta);

      setRemainingMs(next);
      // Поки таймер стоїть, ±хвилини змінюють і тривалість для скидання.
      if (!isRunning) setDurationMs(next);

      if (isRunning) {
        const nextEndsAt = Date.now() + next;
        endsAtRef.current = nextEndsAt;
        setEndsAt(nextEndsAt);
      }
    },
    [isRunning, remainingMs],
  );

  const setMinutes = useCallback(
    (minutes: number, autoStart = false): void => {
      const nextDuration = clampDuration(Math.round(minutes * 60_000));

      setDurationMs(nextDuration);
      setRemainingMs(nextDuration);
      setIsPaused(false);

      if (nextDuration === 0) {
        endsAtRef.current = null;
        setEndsAt(null);
        setIsRunning(false);
        return;
      }

      if (autoStart || isRunning) {
        const nextEndsAt = Date.now() + nextDuration;
        endsAtRef.current = nextEndsAt;
        setEndsAt(nextEndsAt);
        setIsRunning(true);
      } else {
        endsAtRef.current = null;
        setEndsAt(null);
        setIsRunning(false);
      }
    },
    [isRunning],
  );

  useEffect(() => {
    if (!isRunning) return;

    let disposed = false;

    const finish = (): void => {
      if (disposed) return;
      disposed = true;
      endsAtRef.current = null;
      setEndsAt(null);
      setRemainingMs(0);
      setIsPaused(false);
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
    durationMs,
    endsAt,
    isRunning,
    isPaused,
    isFinished: remainingMs === 0 && !isRunning,
    start,
    pause,
    reset,
    addMinutes,
    setMinutes,
  };
}
