import { useEffect, useState } from 'react';

export type WakeLockStatus = 'unsupported' | 'inactive' | 'active';

const isWakeLockSupported = (): boolean =>
  typeof navigator !== 'undefined' && typeof navigator.wakeLock?.request === 'function';

/**
 * Тримає екран увімкненим, поки вкладка видима. Після повернення
 * з фону або після системного release запит повторюється.
 */
export function useWakeLock(enabled: boolean): WakeLockStatus {
  const supported = isWakeLockSupported();
  const [status, setStatus] = useState<WakeLockStatus>(supported ? 'inactive' : 'unsupported');

  useEffect(() => {
    if (!enabled || !supported) return;

    let sentinel: WakeLockSentinel | null = null;
    let disposed = false;

    const request = async (): Promise<void> => {
      if (document.visibilityState !== 'visible') return;

      try {
        const lock = await navigator.wakeLock.request('screen');
        if (disposed) {
          await lock.release();
          return;
        }

        sentinel = lock;
        setStatus('active');

        lock.addEventListener('release', () => {
          if (disposed) return;
          sentinel = null;
          setStatus('inactive');
        });
      } catch {
        if (!disposed) setStatus('inactive');
      }
    };

    const handleVisibility = (): void => {
      if (document.visibilityState === 'visible') {
        void request();
      }
    };

    // Повторюємо запит і після повернення фокуса вікна: браузер міг
    // відхилити перший запит, поки сторінка ще не була активною.
    const handleFocus = (): void => {
      void request();
    };

    void request();
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', handleFocus);

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', handleFocus);
      const current = sentinel;
      sentinel = null;
      if (current) {
        void current.release().catch(() => undefined);
      }
    };
  }, [enabled, supported]);

  if (!supported) return 'unsupported';
  return enabled ? status : 'inactive';
}
