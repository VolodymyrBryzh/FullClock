import React, { useCallback, useState } from 'react';
import { Clock } from './components/Clock.tsx';
import {
  ClockIcon,
  GithubIcon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PlayIcon,
  ProjectIcon,
  ResetIcon,
  SettingsIcon,
  TimerIcon,
  ToggleHideSecondsIcon,
  ToggleShowSecondsIcon,
  ToggleTo12Icon,
  ToggleTo24Icon,
} from './components/Icons.tsx';
import { SettingsPanel } from './components/SettingsPanel.tsx';
import { TimerDisplay } from './components/TimerDisplay.tsx';
import { UpdatePrompt } from './components/UpdatePrompt.tsx';
import { useAutoHide } from './hooks/useAutoHide.ts';
import { useCountdown } from './hooks/useCountdown.ts';
import { useCurrentTime, type ClockPrecision } from './hooks/useCurrentTime.ts';
import { useFullscreen } from './hooks/useFullscreen.ts';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.ts';
import { usePixelShift } from './hooks/usePixelShift.ts';
import { useProjection } from './hooks/useProjection.ts';
import { useSettings } from './hooks/useSettings.ts';
import { useWakeLock } from './hooks/useWakeLock.ts';
import { playAlarm } from './lib/alarm.ts';
import { formatDate } from './lib/format.ts';
import { THEME_COLORS } from './lib/theme.ts';

type Mode = 'clock' | 'timer';

const TIMER_DURATION_MS = 5 * 60_000;

const controlButtonClass =
  'p-2.5 sm:p-3 bg-black text-gray-400 font-semibold rounded-full border border-gray-800 hover:bg-gray-950 hover:text-gray-100 hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-700/75 transition-all';

function App(): React.ReactNode {
  const [settings, updateSettings] = useSettings();
  const [mode, setMode] = useState<Mode>('clock');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const isTimerMode = mode === 'timer';
  const precision: ClockPrecision = isTimerMode
    ? 'off'
    : settings.showSeconds
      ? 'seconds'
      : 'minutes';

  const currentTime = useCurrentTime(precision);
  const {
    isFullscreen,
    supported: fullscreenSupported,
    toggle: toggleFullscreen,
  } = useFullscreen();
  const { controlsVisible } = useAutoHide(3500, !isSettingsOpen);
  const wakeLockStatus = useWakeLock(settings.keepAwake);
  const pixelShift = usePixelShift(settings.antiBurnIn);

  const handleTimerFinish = useCallback((): void => {
    playAlarm();
  }, []);
  const timer = useCountdown(TIMER_DURATION_MS, handleTimerFinish);
  const projection = useProjection({
    settings,
    mode,
    timerRemainingMs: timer.remainingMs,
    timerEndsAt: timer.endsAt,
    timerRunning: timer.isRunning,
  });

  const toggleMode = useCallback((): void => {
    setMode((current) => (current === 'clock' ? 'timer' : 'clock'));
  }, []);

  const toggleTimer = useCallback((): void => {
    if (timer.isRunning) {
      timer.pause();
    } else {
      timer.start();
    }
  }, [timer]);

  useKeyboardShortcuts({
    f: () => {
      void toggleFullscreen();
    },
    s: () => updateSettings({ showSeconds: !settings.showSeconds }),
    m: () => updateSettings({ is12Hour: !settings.is12Hour }),
    d: () => updateSettings({ showDate: !settings.showDate }),
    t: toggleMode,
    p: projection.toggle,
    escape: () => setIsSettingsOpen(false),
    ...(isTimerMode ? { ' ': toggleTimer, r: timer.reset } : {}),
  });

  const hiddenClass = controlsVisible ? 'opacity-100' : 'pointer-events-none opacity-0';
  const mainStyle = {
    '--clock-color': THEME_COLORS[settings.theme],
  } as React.CSSProperties;

  return (
    <main
      className={`relative flex min-h-dvh flex-col items-center justify-center bg-black font-sans antialiased ${
        controlsVisible ? '' : 'cursor-hidden'
      }`}
      style={mainStyle}
    >
      <div
        className="clock-display flex w-full flex-col items-center justify-center gap-[clamp(0.5rem,2vh,1.5rem)] px-2"
        style={{
          transform: `translate3d(${pixelShift.x}px, ${pixelShift.y}px, 0)`,
          opacity: settings.brightness,
          color: 'var(--clock-color)',
        }}
      >
        {isTimerMode ? (
          <TimerDisplay remainingMs={timer.remainingMs} isRunning={timer.isRunning} />
        ) : (
          <Clock
            time={currentTime}
            is12Hour={settings.is12Hour}
            showSeconds={settings.showSeconds}
          />
        )}

        {!isTimerMode && settings.showDate && (
          <p className="clock-date">{formatDate(currentTime)}</p>
        )}
      </div>

      {/* Кнопка-посилання на GitHub */}
      <a
        href="https://github.com/VolodymyrBryzh/FullClock"
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1.25rem,env(safe-area-inset-left))] z-30 hidden transition-opacity duration-300 sm:block ${controlButtonClass} ${hiddenClass}`}
        title="Відкрити GitHub репозиторій"
        aria-label="Відкрити GitHub репозиторій"
      >
        <GithubIcon />
      </a>

      {/* Керування таймером */}
      {isTimerMode && !isSettingsOpen && (
        <div
          data-controls
          className={`absolute bottom-[max(5.75rem,calc(env(safe-area-inset-bottom)+5rem))] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 transition-opacity duration-300 sm:gap-3 ${hiddenClass}`}
        >
          <button
            type="button"
            onClick={() => timer.addMinutes(1)}
            className={controlButtonClass}
            title="Додати хвилину"
            aria-label="Додати хвилину"
          >
            <span className="flex h-8 w-8 items-center justify-center text-sm font-semibold">
              +1
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTimer}
            className={controlButtonClass}
            title={timer.isRunning ? 'Пауза' : 'Запустити таймер'}
            aria-label={timer.isRunning ? 'Пауза' : 'Запустити таймер'}
          >
            {timer.isRunning ? <PauseIcon /> : <PlayIcon />}
          </button>

          <button
            type="button"
            onClick={() => timer.addMinutes(5)}
            className={controlButtonClass}
            title="Додати 5 хвилин"
            aria-label="Додати 5 хвилин"
          >
            <span className="flex h-8 w-8 items-center justify-center text-sm font-semibold">
              +5
            </span>
          </button>

          <button
            type="button"
            onClick={timer.reset}
            className={controlButtonClass}
            title="Скинути таймер"
            aria-label="Скинути таймер"
          >
            <ResetIcon />
          </button>
        </div>
      )}

      {/* Панель керування у правому кутку */}
      <div
        data-controls
        className={`absolute right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 flex items-center gap-2 transition-opacity duration-300 sm:gap-3 ${hiddenClass}`}
      >
        <button
          type="button"
          onClick={() => updateSettings({ showSeconds: !settings.showSeconds })}
          className={controlButtonClass}
          title={settings.showSeconds ? 'Вимкнути показ секунд' : 'Увімкнути показ секунд'}
          aria-label={settings.showSeconds ? 'Вимкнути показ секунд' : 'Увімкнути показ секунд'}
          aria-pressed={settings.showSeconds}
        >
          {settings.showSeconds ? <ToggleHideSecondsIcon /> : <ToggleShowSecondsIcon />}
        </button>

        <button
          type="button"
          onClick={() => updateSettings({ is12Hour: !settings.is12Hour })}
          className={controlButtonClass}
          title={
            settings.is12Hour
              ? 'Перемкнути на 24-годинний формат'
              : 'Перемкнути на 12-годинний формат'
          }
          aria-label={
            settings.is12Hour
              ? 'Перемкнути на 24-годинний формат'
              : 'Перемкнути на 12-годинний формат'
          }
          aria-pressed={settings.is12Hour}
        >
          {settings.is12Hour ? <ToggleTo24Icon /> : <ToggleTo12Icon />}
        </button>

        <button
          type="button"
          onClick={toggleMode}
          className={controlButtonClass}
          title={isTimerMode ? 'Показати годинник' : 'Показати таймер'}
          aria-label={isTimerMode ? 'Показати годинник' : 'Показати таймер'}
        >
          {isTimerMode ? <ClockIcon /> : <TimerIcon />}
        </button>

        {fullscreenSupported && (
          <button
            type="button"
            onClick={() => {
              void toggleFullscreen();
            }}
            className={controlButtonClass}
            title={isFullscreen ? 'Вийти з повного екрану' : 'На весь екран'}
            aria-label={isFullscreen ? 'Вийти з повного екрану' : 'На весь екран'}
          >
            {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
          </button>
        )}

        {projection.supported && (
          <button
            type="button"
            onClick={projection.toggle}
            className={`${controlButtonClass} max-sm:hidden`}
            title={projection.isProjecting ? 'Закрити проєкцію' : 'Проєктувати на другий екран'}
            aria-label={
              projection.isProjecting ? 'Закрити проєкцію' : 'Проєктувати на другий екран'
            }
            aria-pressed={projection.isProjecting}
            style={
              projection.isProjecting ? { color: '#6ee7b7', borderColor: '#047857' } : undefined
            }
          >
            <ProjectIcon />
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsSettingsOpen((open) => !open)}
          className={controlButtonClass}
          title="Налаштування"
          aria-label="Налаштування"
          aria-expanded={isSettingsOpen}
          aria-haspopup="dialog"
        >
          <SettingsIcon />
        </button>
      </div>

      {isSettingsOpen && (
        <SettingsPanel
          settings={settings}
          wakeLockStatus={wakeLockStatus}
          onChange={updateSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {projection.notice && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute top-[max(1.25rem,env(safe-area-inset-top))] left-1/2 z-40 w-[min(32rem,calc(100vw-2.5rem))] -translate-x-1/2 rounded-2xl border border-gray-800 bg-gray-950/95 px-4 py-2 text-center text-xs leading-relaxed text-gray-300 shadow-xl backdrop-blur"
        >
          {projection.notice}
        </div>
      )}

      <UpdatePrompt />
    </main>
  );
}

export default App;
