import React, { memo } from 'react';
import { formatCountdown } from '../lib/format.ts';

interface TimerDisplayProps {
  remainingMs: number;
  isRunning: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = memo(({ remainingMs, isRunning }) => {
  const text = formatCountdown(remainingMs);
  const isFinished = remainingMs === 0;
  const fontSize = text.length > 5 ? 'min(19vw, 34vh)' : 'min(26vw, 46vh)';
  const label = isFinished ? 'Завершено' : isRunning ? 'Таймер іде' : 'Таймер';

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
    </div>
  );
});

TimerDisplay.displayName = 'TimerDisplay';
