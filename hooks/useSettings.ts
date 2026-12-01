import { useCallback, useEffect, useState } from 'react';
import {
  SETTINGS_KEY,
  loadSettings,
  sanitizeSettings,
  saveSettings,
  type Settings,
} from '../lib/settings.ts';

export type UpdateSettings = (patch: Partial<Settings>) => void;

/**
 * Єдине джерело налаштувань: читає localStorage один раз, зберігає
 * кожну зміну та синхронізує значення між вкладками.
 */
export function useSettings(): [Settings, UpdateSettings] {
  const [settings, setSettings] = useState<Settings>(() => loadSettings());

  const update = useCallback<UpdateSettings>((patch) => {
    setSettings((previous) => sanitizeSettings({ ...previous, ...patch }));
  }, []);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent): void => {
      if (event.key === SETTINGS_KEY) {
        setSettings(loadSettings());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return [settings, update];
}
