import { useCallback, useEffect, useRef, useState } from 'react';

const isKeyboardFocused = (element: HTMLElement): boolean => {
  try {
    return element.matches(':focus-visible');
  } catch {
    return false;
  }
};

interface AutoHideControls {
  controlsVisible: boolean;
  reveal: () => void;
}

/**
 * Ховає елементи керування (і курсор) після періоду бездіяльності.
 * Будь-який рух мишки, дотик або натискання клавіші повертає їх.
 * Поки фокус усередині панелі керування, ховання відкладається.
 */
export function useAutoHide(timeoutMs = 3500, enabled = true): AutoHideControls {
  const [visible, setVisible] = useState(true);
  const timeoutRef = useRef<number | undefined>(undefined);

  const clearTimer = useCallback((): void => {
    if (timeoutRef.current !== undefined) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  const scheduleHide = useCallback((): void => {
    clearTimer();
    if (!enabled) return;

    timeoutRef.current = window.setTimeout(() => {
      const active = document.activeElement;
      const focusedControl =
        active instanceof HTMLElement &&
        active.closest('[data-controls]') !== null &&
        isKeyboardFocused(active);

      // Не ховаємо керування з-під клавіатурного фокуса.
      if (focusedControl) return;

      setVisible(false);
    }, timeoutMs);
  }, [clearTimer, enabled, timeoutMs]);

  const reveal = useCallback((): void => {
    setVisible(true);
    scheduleHide();
  }, [scheduleHide]);

  useEffect(() => {
    if (!enabled) {
      clearTimer();
      return;
    }

    scheduleHide();

    const events: string[] = ['mousemove', 'mousedown', 'touchstart', 'keydown'];
    events.forEach((event) => window.addEventListener(event, reveal, { passive: true }));

    return () => {
      events.forEach((event) => window.removeEventListener(event, reveal));
      clearTimer();
    };
  }, [clearTimer, enabled, reveal, scheduleHide]);

  return { controlsVisible: enabled ? visible : true, reveal };
}
