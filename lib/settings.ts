export type ClockTheme = 'white' | 'amber' | 'green';

export interface Settings {
  version: 1;
  is12Hour: boolean;
  showSeconds: boolean;
  showDate: boolean;
  theme: ClockTheme;
  /** Яскравість дисплея: 0.2 – 1. */
  brightness: number;
  /** Не давати екрану згаснути (Wake Lock API). */
  keepAwake: boolean;
  /** Періодично зміщувати годинник, щоб не вигоряв OLED. */
  antiBurnIn: boolean;
}

export const SETTINGS_KEY = 'fullclock_settings_v1';

export const LEGACY_KEYS = {
  is12Hour: 'clock_is_12_hour',
  showSeconds: 'clock_show_seconds',
} as const;

export const THEMES: readonly ClockTheme[] = ['white', 'amber', 'green'];

export const DEFAULT_SETTINGS: Settings = {
  version: 1,
  is12Hour: false,
  showSeconds: false,
  showDate: false,
  theme: 'white',
  brightness: 1,
  keepAwake: true,
  antiBurnIn: true,
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

function readBoolean(raw: unknown, fallback: boolean): boolean {
  return typeof raw === 'boolean' ? raw : fallback;
}

/** Приводить будь-який вхід (localStorage, стара версія) до валідних налаштувань. */
export function sanitizeSettings(input: unknown): Settings {
  if (typeof input !== 'object' || input === null) {
    return { ...DEFAULT_SETTINGS };
  }

  const raw = input as Record<string, unknown>;
  const theme = THEMES.includes(raw.theme as ClockTheme)
    ? (raw.theme as ClockTheme)
    : DEFAULT_SETTINGS.theme;

  return {
    version: 1,
    is12Hour: readBoolean(raw.is12Hour, DEFAULT_SETTINGS.is12Hour),
    showSeconds: readBoolean(raw.showSeconds, DEFAULT_SETTINGS.showSeconds),
    showDate: readBoolean(raw.showDate, DEFAULT_SETTINGS.showDate),
    theme,
    brightness:
      typeof raw.brightness === 'number' && Number.isFinite(raw.brightness)
        ? clamp(raw.brightness, 0.2, 1)
        : DEFAULT_SETTINGS.brightness,
    keepAwake: readBoolean(raw.keepAwake, DEFAULT_SETTINGS.keepAwake),
    antiBurnIn: readBoolean(raw.antiBurnIn, DEFAULT_SETTINGS.antiBurnIn),
  };
}

function parseLegacyBoolean(raw: string, fallback: boolean): boolean {
  try {
    const parsed: unknown = JSON.parse(raw);
    return typeof parsed === 'boolean' ? parsed : fallback;
  } catch {
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return fallback;
  }
}

/**
 * Читає налаштування з localStorage. Якщо нового формату ще немає,
 * переносить значення старих окремих ключів і видаляє їх.
 */
export function loadSettings(storage: Storage = localStorage): Settings {
  try {
    const stored = storage.getItem(SETTINGS_KEY);
    if (stored !== null) {
      return sanitizeSettings(JSON.parse(stored) as unknown);
    }

    const legacyIs12Hour = storage.getItem(LEGACY_KEYS.is12Hour);
    const legacyShowSeconds = storage.getItem(LEGACY_KEYS.showSeconds);
    const migrated: Settings = { ...DEFAULT_SETTINGS };

    if (legacyIs12Hour !== null) {
      migrated.is12Hour = parseLegacyBoolean(legacyIs12Hour, migrated.is12Hour);
    }
    if (legacyShowSeconds !== null) {
      migrated.showSeconds = parseLegacyBoolean(legacyShowSeconds, migrated.showSeconds);
    }

    if (legacyIs12Hour !== null || legacyShowSeconds !== null) {
      saveSettings(migrated, storage);
      storage.removeItem(LEGACY_KEYS.is12Hour);
      storage.removeItem(LEGACY_KEYS.showSeconds);
    }

    return migrated;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings, storage: Storage = localStorage): void {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Приватний режим або переповнене сховище — налаштування просто не збережуться.
  }
}
