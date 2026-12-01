import type { Settings } from './settings.ts';

export const PROJECTION_CHANNEL = 'fullclock_projection_v1';
export const PROJECTION_PARAM = 'projection';
export const PROJECTION_WINDOW_NAME = 'fullclock_projection';
export const PROJECTION_CLOSED_KEY = 'fullclock_projection_closed';

/** Позначка переживає перезавантаження вікна, яке деякі браузери роблять замість закриття. */
export function markProjectionClosed(storage: Storage = localStorage): void {
  try {
    storage.setItem(PROJECTION_CLOSED_KEY, '1');
  } catch {
    // Приватний режим — тоді покладаємося лише на window.close().
  }
}

export function clearProjectionClosed(storage: Storage = localStorage): void {
  try {
    storage.removeItem(PROJECTION_CLOSED_KEY);
  } catch {
    // Нічого не робимо: позначка просто не збережеться.
  }
}

export function isProjectionMarkedClosed(storage: Storage = localStorage): boolean {
  try {
    return storage.getItem(PROJECTION_CLOSED_KEY) !== null;
  } catch {
    return false;
  }
}

export type ProjectionMode = 'clock' | 'timer';

/** Стан, який головне вікно транслює у вікно проєкції. */
export interface ProjectionSnapshot {
  settings: Settings;
  mode: ProjectionMode;
  timerRemainingMs: number;
  timerDurationMs: number;
  /** Абсолютний час завершення таймера; null, коли таймер на паузі. */
  timerEndsAt: number | null;
  timerRunning: boolean;
  timerPaused: boolean;
}

export type ProjectionMessage =
  | { type: 'ready' }
  | { type: 'discover' }
  | { type: 'opened' }
  | { type: 'closed' }
  | { type: 'close' }
  | { type: 'state'; snapshot: ProjectionSnapshot };

export function isProjectionWindow(search: string = window.location.search): boolean {
  return new URLSearchParams(search).get(PROJECTION_PARAM) === '1';
}

/** Відкриває той самий застосунок в окремому вікні в режимі проєкції. */
export function buildProjectionUrl(href: string): string {
  const url = new URL(href);
  url.searchParams.set(PROJECTION_PARAM, '1');
  url.hash = '';
  return url.toString();
}

export function projectionWindowFeatures(width: number, height: number): string {
  return `popup=yes,width=${Math.round(width)},height=${Math.round(height)}`;
}

export interface ProjectionScreenInfo {
  availLeft: number;
  availTop: number;
  availWidth: number;
  availHeight: number;
  isPrimary: boolean;
}

/** Перший неосновний дисплей — саме на нього проєктуємо. */
export function pickExternalScreen(
  screens: readonly ProjectionScreenInfo[],
): ProjectionScreenInfo | null {
  return screens.find((screen) => !screen.isPrimary) ?? null;
}

export type PlacementResult = 'placed' | 'no-secondary' | 'failed';

/**
 * Намагається перемістити вікно проєкції на другий екран.
 * Window Management API є лише в Chromium; в інших браузерах вікно
 * відкривається на поточному екрані й користувач перетягує його вручну.
 */
export async function placeProjectionOnExternalScreen(
  projection: Window,
): Promise<PlacementResult> {
  if (typeof window.getScreenDetails !== 'function') return 'failed';

  try {
    const details = await window.getScreenDetails();
    const target = pickExternalScreen(details.screens);
    if (!target) return 'no-secondary';

    projection.moveTo(target.availLeft, target.availTop);
    projection.resizeTo(target.availWidth, target.availHeight);
    return 'placed';
  } catch {
    return 'failed';
  }
}

export function openProjectionWindow(): Window | null {
  const width = Math.max(640, Math.round(window.screen.availWidth * 0.85));
  const height = Math.max(480, Math.round(window.screen.availHeight * 0.85));

  return window.open(
    buildProjectionUrl(window.location.href),
    PROJECTION_WINDOW_NAME,
    projectionWindowFeatures(width, height),
  );
}
