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
const TIMER_PRESETS_MIN = [1, 3, 5, 10, 25] as const;

const toolbarClass =
  'flex items-center gap-1 rounded-full border border-white/10 bg-black/70 p-1 shadow-lg shadow-black/40 backdrop-blur-md';

const toolbarButtonClass =
  'flex h-10 w-10 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-white/10 hover:text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25 [&_svg]:h-5 [&_svg]:w-5';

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
  const timerProgress =
    timer.durationMs > 0 ? Math.min(1, Math.max(0, timer.remainingMs / timer.durationMs)) : 0;
  const projection = useProjection({
    settings,
    mode,
    timerRemainingMs: timer.remainingMs,
    timerDurationMs: timer.durationMs,
    timerEndsAt: timer.endsAt,
    timerRunning: timer.isRunning,
    timerPaused: timer.isPaused,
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
          <TimerDisplay
            remainingMs={timer.remainingMs}
            isRunning={timer.isRunning}
            isPaused={timer.isPaused}
            progress={timerProgress}
          />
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

      {/* Посилання на GitHub */}
      <a
        href="https://github.com/VolodymyrBryzh/FullClock"
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-[max(1.25rem,env(safe-area-inset-left))] z-30 hidden h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-black/70 text-gray-400 shadow-lg shadow-black/40 backdrop-blur-md transition-opacity duration-300 hover:bg-white/10 hover:text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25 sm:flex [&_svg]:h-5 [&_svg]:w-5 ${hiddenClass}`}
        title="Відкрити GitHub репозиторій"
        aria-label="Відкрити GitHub репозиторій"
      >
        <GithubIcon />
      </a>

      {/* Керування таймером */}
      {isTimerMode && !isSettingsOpen && (
        <div
          data-controls
          className={`absolute bottom-[max(5.75rem,calc(env(safe-area-inset-bottom)+5rem))] left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-3 transition-opacity duration-300 ${hiddenClass}`}
        >
          {!timer.isRunning && (
            <div className="flex flex-wrap justify-center gap-1.5 px-4">
              {TIMER_PRESETS_MIN.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  onClick={() => timer.setMinutes(minutes, true)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-400 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25"
                  title={`Запустити таймер на ${minutes} хв`}
                  aria-label={`Запустити таймер на ${minutes} хв`}
                >
                  {minutes} хв
                </button>
              ))}
            </div>
          )}

          <div className={toolbarClass}>
            <button
              type="button"
              onClick={() => timer.addMinutes(-1)}
              className={`${toolbarButtonClass} text-sm font-semibold`}
              title="Відняти хвилину"
              aria-label="Відняти хвилину"
            >
              −1
            </button>

            <button
              type="button"
              onClick={toggleTimer}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-gray-900 transition-colors hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 [&_svg]:h-5 [&_svg]:w-5"
              title={timer.isRunning ? 'Пауза' : 'Запустити таймер'}
              aria-label={timer.isRunning ? 'Пауза' : 'Запустити таймер'}
            >
              {timer.isRunning ? <PauseIcon /> : <PlayIcon />}
            </button>

            <button
              type="button"
              onClick={() => timer.addMinutes(1)}
              className={`${toolbarButtonClass} text-sm font-semibold`}
              title="Додати хвилину"
              aria-label="Додати хвилину"
            >
              +1
            </button>

            <button
              type="button"
              onClick={timer.reset}
              className={toolbarButtonClass}
              title="Скинути таймер"
              aria-label="Скинути таймер"
            >
              <ResetIcon />
            </button>
          </div>
        </div>
      )}

      {/* Панель керування у правому кутку */}
      <div
        data-controls
        className={`absolute right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-30 transition-opacity duration-300 ${toolbarClass} ${hiddenClass}`}
      >
        <button
          type="button"
          onClick={toggleMode}
          className={toolbarButtonClass}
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
            className={toolbarButtonClass}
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
            className={`${toolbarButtonClass} max-sm:hidden ${
              projection.isProjecting
                ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/20'
                : ''
            }`}
            title={projection.isProjecting ? 'Закрити проєкцію' : 'Проєктувати на другий екран'}
            aria-label={
              projection.isProjecting ? 'Закрити проєкцію' : 'Проєктувати на другий екран'
            }
            aria-pressed={projection.isProjecting}
          >
            <ProjectIcon />
          </button>
        )}

        <span className="mx-0.5 h-6 w-px bg-white/10" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setIsSettingsOpen((open) => !open)}
          className={toolbarButtonClass}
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
