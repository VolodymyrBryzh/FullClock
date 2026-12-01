import React, { memo } from 'react';
import { formatCountdown } from '../lib/format.ts';

interface TimerDisplayProps {
  remainingMs: number;
  isRunning: boolean;
  isPaused?: boolean;
  /** Частка часу, що залишилась (0…1). Якщо не передана, смуга не показується. */
  progress?: number;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = memo(
  ({ remainingMs, isRunning, isPaused = false, progress }) => {
    const text = formatCountdown(remainingMs);
    const isFinished = remainingMs === 0;
    const fontSize = text.length > 5 ? 'min(19vw, 34vh)' : 'min(26vw, 46vh)';
    const label = isFinished
      ? 'Завершено'
      : isRunning
        ? 'Таймер іде'
        : isPaused
          ? 'Пауза'
          : 'Таймер';
    const progressPercent =
      progress === undefined ? null : Math.round(Math.min(1, Math.max(0, progress)) * 100);

    return (
      <div
        className="flex cursor-default flex-col items-center justify-center text-center select-none"
        role="timer"
        aria-live="off"
      >
        <div
          style={{ fontSize }}
          className={`font-mono leading-none font-bold tracking-wider tabular-nums whitespace-nowrap ${
            isFinished ? 'timer-done' : ''
          }`}
        >
          {text}
        </div>
        <span className="mt-[clamp(0.5rem,1.5vh,1.25rem)] text-[clamp(0.7rem,1.1vw,1rem)] tracking-[0.35em] text-gray-500 uppercase">
          {label}
        </span>

        {progressPercent !== null && (
          <div
            role="progressbar"
            aria-label="Залишок часу"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            className="mt-[clamp(0.75rem,1.8vh,1.25rem)] h-0.5 w-[min(58vw,22rem)] overflow-hidden rounded-full bg-white/10"
          >
            <div
              className="h-full rounded-full bg-current opacity-70 transition-[width] duration-200 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>
    );
  },
);

TimerDisplay.displayName = 'TimerDisplay';
