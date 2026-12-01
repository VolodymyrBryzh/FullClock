import React from 'react';
import type { WakeLockStatus } from '../hooks/useWakeLock.ts';
import { THEMES, type Settings } from '../lib/settings.ts';
import { THEME_COLORS, THEME_LABELS } from '../lib/theme.ts';
import { CloseIcon } from './Icons.tsx';

interface SettingsPanelProps {
  settings: Settings;
  wakeLockStatus: WakeLockStatus;
  onChange: (patch: Partial<Settings>) => void;
  onClose: () => void;
}

interface ToggleRowProps {
  label: string;
  hint?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleRow: React.FC<ToggleRowProps> = ({
  label,
  hint,
  checked,
  disabled = false,
  onChange,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    onClick={() => onChange(!checked)}
    className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-2 text-left transition-colors hover:bg-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-600 disabled:cursor-not-allowed disabled:opacity-40"
  >
    <span className="flex flex-col">
      <span className="text-sm text-gray-200">{label}</span>
      {hint && <span className="text-xs text-gray-500">{hint}</span>}
    </span>
    <span
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${
        checked ? 'bg-emerald-500' : 'bg-gray-700'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

const wakeLockHint = (status: WakeLockStatus): string => {
  if (status === 'unsupported') return 'Не підтримується цим браузером';
  return status === 'active' ? 'Екран не згасне' : 'Неактивний';
};

const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd className="rounded border border-gray-700 bg-gray-900 px-1 py-0.5 font-mono text-[10px] text-gray-300">
    {children}
  </kbd>
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  wakeLockStatus,
  onChange,
  onClose,
}) => (
  <>
    <div className="fixed inset-0 z-20" onClick={onClose} aria-hidden="true" />

    <section
      role="dialog"
      aria-modal="true"
      aria-label="Налаштування"
      className="absolute right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] z-40 max-h-[calc(100dvh-8rem)] w-[min(20rem,calc(100vw-2.5rem))] overflow-y-auto rounded-2xl border border-gray-800 bg-gray-950/95 p-4 shadow-2xl backdrop-blur"
    >
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-gray-200">Налаштування</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити налаштування"
          className="rounded-full p-1.5 text-gray-500 transition-colors hover:bg-gray-900 hover:text-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-600"
        >
          <CloseIcon />
        </button>
      </div>

      <ToggleRow
        label="Секунди"
        checked={settings.showSeconds}
        onChange={(checked) => onChange({ showSeconds: checked })}
      />
      <ToggleRow
        label="12-годинний формат"
        checked={settings.is12Hour}
        onChange={(checked) => onChange({ is12Hour: checked })}
      />
      <ToggleRow
        label="Дата під годинником"
        checked={settings.showDate}
        onChange={(checked) => onChange({ showDate: checked })}
      />

      <div className="my-2 h-px bg-gray-800" />

      <div className="px-1 py-1">
        <span className="text-sm text-gray-200">Колір</span>
        <div className="mt-2 flex gap-2">
          {THEMES.map((theme) => (
            <button
              key={theme}
              type="button"
              aria-pressed={settings.theme === theme}
              onClick={() => onChange({ theme })}
              className={`flex-1 rounded-lg border px-2 py-1.5 text-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-600 ${
                settings.theme === theme
                  ? 'border-gray-500 bg-gray-900 text-gray-100'
                  : 'border-gray-800 text-gray-500 hover:border-gray-700 hover:text-gray-300'
              }`}
            >
              <span
                className="mx-auto mb-1 block h-3 w-3 rounded-full"
                style={{ backgroundColor: THEME_COLORS[theme] }}
              />
              {THEME_LABELS[theme]}
            </button>
          ))}
        </div>
      </div>

      <div className="px-1 py-2">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-200">Яскравість</span>
          <span className="text-xs text-gray-500 tabular-nums">
            {Math.round(settings.brightness * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={100}
          step={5}
          value={Math.round(settings.brightness * 100)}
          onChange={(event) => onChange({ brightness: Number(event.target.value) / 100 })}
          aria-label="Яскравість дисплея"
          className="mt-2 w-full accent-gray-200"
        />
      </div>

      <div className="my-2 h-px bg-gray-800" />

      <ToggleRow
        label="Не давати екрану згаснути"
        hint={wakeLockHint(wakeLockStatus)}
        checked={settings.keepAwake}
        disabled={wakeLockStatus === 'unsupported'}
        onChange={(checked) => onChange({ keepAwake: checked })}
      />
      <ToggleRow
        label="Захист від вигорання"
        hint="Зсуває дисплей на кілька пікселів"
        checked={settings.antiBurnIn}
        onChange={(checked) => onChange({ antiBurnIn: checked })}
      />

      <div className="my-2 h-px bg-gray-800" />

      <div className="space-y-1.5 px-1 text-[11px] leading-relaxed text-gray-500">
        <p className="font-medium text-gray-400">Клавіші</p>
        <p className="flex flex-wrap items-center gap-1">
          <Kbd>F</Kbd> повний екран <Kbd>S</Kbd> секунди <Kbd>M</Kbd> 12/24
        </p>
        <p className="flex flex-wrap items-center gap-1">
          <Kbd>D</Kbd> дата <Kbd>T</Kbd> таймер <Kbd>P</Kbd> проєкція
        </p>
        <p className="flex flex-wrap items-center gap-1">
          <Kbd>Пробіл</Kbd> старт/пауза таймера
        </p>
      </div>
    </section>
  </>
);

SettingsPanel.displayName = 'SettingsPanel';
