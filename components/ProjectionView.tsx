import React, { useEffect, useState } from 'react';
import { useAutoHide } from '../hooks/useAutoHide.ts';
import { useCurrentTime } from '../hooks/useCurrentTime.ts';
import { useFullscreen } from '../hooks/useFullscreen.ts';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts.ts';
import { usePixelShift } from '../hooks/usePixelShift.ts';
import { useWakeLock } from '../hooks/useWakeLock.ts';
import { formatDate } from '../lib/format.ts';
import {
  PROJECTION_CHANNEL,
  isProjectionMarkedClosed,
  markProjectionClosed,
  type ProjectionMessage,
  type ProjectionSnapshot,
} from '../lib/projection.ts';
import { loadSettings } from '../lib/settings.ts';
import { THEME_COLORS } from '../lib/theme.ts';
import { Clock } from './Clock.tsx';
import { TimerDisplay } from './TimerDisplay.tsx';

const HINT_TIMEOUT_MS = 5000;

/**
 * Вікно проєкції: чистий дисплей без керування. Отримує стан від
 * головного вікна через BroadcastChannel, тому на другому екрані
 * видно ті самі годинник, таймер, тему та яскравість.
 */
export const ProjectionView: React.FC = () => {
  const [snapshot, setSnapshot] = useState<ProjectionSnapshot | null>(null);
  const [fallbackSettings] = useState(() => loadSettings());
  const [now, setNow] = useState(() => Date.now());
  const [hintVisible, setHintVisible] = useState(true);
  const [isClosed, setIsClosed] = useState(() => isProjectionMarkedClosed());

  useEffect(() => {
    document.title = 'FullClock — Проєкція';

    if (isClosed || typeof BroadcastChannel === 'undefined') return;

    const channel = new BroadcastChannel(PROJECTION_CHANNEL);

    channel.onmessage = (event: MessageEvent<ProjectionMessage>) => {
      const message = event.data;

      if (message.type === 'state') {
        setSnapshot(message.snapshot);
        setNow(Date.now());
      } else if (message.type === 'close') {
        // Деякі браузери не дають закрити вкладку зі скрипта й перезавантажують
        // її. Позначка в localStorage не дасть їй знову під'єднатися до проєкції.
        markProjectionClosed();
        setIsClosed(true);
        window.close();
      } else if (message.type === 'discover') {
        channel.postMessage({ type: 'opened' });
      }
    };

    channel.postMessage({ type: 'ready' });

    const handlePageHide = (): void => {
      channel.postMessage({ type: 'closed' });
    };
    window.addEventListener('pagehide', handlePageHide);

    return () => {
      channel.postMessage({ type: 'closed' });
      window.removeEventListener('pagehide', handlePageHide);
      channel.close();
    };
  }, [isClosed]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setHintVisible(false), HINT_TIMEOUT_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  // Перший клік у вікні проєкції робить його повноекранним.
  useEffect(() => {
    const requestFullscreen = (): void => {
      if (document.fullscreenElement) return;
      void document.documentElement.requestFullscreen().catch(() => undefined);
    };

    window.addEventListener('pointerdown', requestFullscreen, { once: true });
    return () => window.removeEventListener('pointerdown', requestFullscreen);
  }, []);

  const settings = snapshot?.settings ?? fallbackSettings;
  const mode = snapshot?.mode ?? 'clock';
  const precision =
    isClosed || mode === 'timer' ? 'off' : settings.showSeconds ? 'seconds' : 'minutes';
  const currentTime = useCurrentTime(precision);
  const pixelShift = usePixelShift(settings.antiBurnIn && !isClosed);
  const { controlsVisible } = useAutoHide(3000);
  const { toggle: toggleFullscreen } = useFullscreen();

  useWakeLock(settings.keepAwake && !isClosed);
  useKeyboardShortcuts({
    f: () => {
      void toggleFullscreen();
    },
  });

  const timerEndsAt = mode === 'timer' ? (snapshot?.timerEndsAt ?? null) : null;

  useEffect(() => {
    if (timerEndsAt === null) return;

    const intervalId = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(intervalId);
  }, [timerEndsAt]);

  const remainingMs =
    timerEndsAt !== null ? Math.max(0, timerEndsAt - now) : (snapshot?.timerRemainingMs ?? 0);
  const timerRunning =
    mode === 'timer' &&
    snapshot?.timerRunning === true &&
    timerEndsAt !== null &&
    timerEndsAt > now;
  const timerDurationMs = mode === 'timer' ? (snapshot?.timerDurationMs ?? 0) : 0;
  const timerProgress =
    timerDurationMs > 0 ? Math.min(1, Math.max(0, remainingMs / timerDurationMs)) : 0;
  const timerPaused = mode === 'timer' && snapshot?.timerPaused === true;
  const mainStyle = {
    '--clock-color': THEME_COLORS[settings.theme],
  } as React.CSSProperties;

  if (isClosed) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-black px-6 text-center font-sans">
        <p className="text-sm tracking-[0.2em] text-gray-400 uppercase">Проєкцію завершено</p>
        <p className="text-xs text-gray-600">Вікно можна закрити.</p>
      </main>
    );
  }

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
        {mode === 'timer' ? (
          <TimerDisplay
            remainingMs={remainingMs}
            isRunning={timerRunning}
            isPaused={timerPaused}
            progress={timerProgress}
          />
        ) : (
          <Clock
            time={currentTime}
            is12Hour={settings.is12Hour}
            showSeconds={settings.showSeconds}
          />
        )}

        {mode === 'clock' && settings.showDate && (
          <p className="clock-date">{formatDate(currentTime)}</p>
        )}
      </div>

      <p
        className={`pointer-events-none absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 text-center text-[10px] tracking-[0.25em] whitespace-nowrap text-gray-500 uppercase transition-opacity duration-1000 ${
          hintVisible ? 'opacity-60' : 'opacity-0'
        }`}
      >
        Клік — повний екран · F — перемкнути
      </p>
    </main>
  );
};
