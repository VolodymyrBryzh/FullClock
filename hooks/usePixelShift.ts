import { useEffect, useState } from 'react';

export interface PixelShiftOffset {
  x: number;
  y: number;
}

const NO_SHIFT: PixelShiftOffset = { x: 0, y: 0 };

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Раз на кілька хвилин зсуває дисплей на кілька пікселів, щоб статичні
 * цифри не випалювали OLED-матрицю чи пікселі проєктора.
 */
export function usePixelShift(enabled: boolean, intervalMs = 120_000, range = 8): PixelShiftOffset {
  const [offset, setOffset] = useState<PixelShiftOffset>(NO_SHIFT);
  const reduceMotion = prefersReducedMotion();
  const active = enabled && !reduceMotion;

  useEffect(() => {
    if (!active) return;

    const shift = (): void => {
      const randomOffset = (): number => Math.round((Math.random() * 2 - 1) * range);
      setOffset({ x: randomOffset(), y: randomOffset() });
    };

    const intervalId = window.setInterval(shift, intervalMs);
    return () => window.clearInterval(intervalId);
  }, [active, intervalMs, range]);

  return active ? offset : NO_SHIFT;
}
