import { useEffect, useState } from 'react';

export type ClockPrecision = 'seconds' | 'minutes' | 'off';

/**
 * Повертає поточний час із точністю, яка зараз потрібна.
 *
 * - 'seconds' — оновлення на межі кожної секунди;
 * - 'minutes' — оновлення на межі кожної хвилини (менше ререндерів і енергії);
 * - 'off' — годинник не показується, таймерів не тримаємо.
 *
 * Після повернення вкладки з фону час синхронізується одразу, тому
 * після сну пристрою годинник не відстає.
 */
export const useCurrentTime = (precision: ClockPrecision): Date => {
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  useEffect(() => {
    if (precision === 'off') return;

    let timeoutId: number | undefined;

    const schedule = (now: Date): void => {
      const elapsedInSecond = now.getMilliseconds();
      const elapsedInMinute = now.getSeconds() * 1000 + elapsedInSecond;
      const delay = precision === 'seconds' ? 1000 - elapsedInSecond : 60_000 - elapsedInMinute;

      timeoutId = window.setTimeout(tick, delay);
    };

    function tick(): void {
      const now = new Date();
      setCurrentTime(now);
      schedule(now);
    }

    const sync = (): void => {
      window.clearTimeout(timeoutId);
      tick();
    };

    const handleVisibilityChange = (): void => {
      if (document.visibilityState === 'visible') sync();
    };

    // Синхронізуємо одразу після зміни точності чи повернення на екран,
    // але асинхронно, щоб не робити setState прямо в тілі ефекту.
    timeoutId = window.setTimeout(tick, 0);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', sync);

    return () => {
      window.clearTimeout(timeoutId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', sync);
    };
  }, [precision]);

  return currentTime;
};
