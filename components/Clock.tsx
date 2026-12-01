import React, { memo } from 'react';
import { clockFontSizeCss, getClockFontSize, getClockParts } from '../lib/format.ts';

interface ClockProps {
  time: Date;
  is12Hour: boolean;
  showSeconds: boolean;
}

export const Clock: React.FC<ClockProps> = memo(({ time, is12Hour, showSeconds }) => {
  const { hours, minutes, seconds, suffix } = getClockParts(time, is12Hour);
  const fontSize = clockFontSizeCss(getClockFontSize(is12Hour, showSeconds));

  const timeOnly = `${hours}:${minutes}`;
  const suffixClass = is12Hour ? 'show' : 'hide';
  const secondsClass = showSeconds ? 'show' : 'hide';

  return (
    <div
      className="flex w-full cursor-default flex-col items-center justify-center overflow-hidden text-center select-none"
      role="timer"
      aria-live="off"
    >
      <div
        style={{ fontSize }}
        className="animate-clock-enter transition-clock-size flex w-full items-baseline justify-center overflow-hidden font-mono leading-none font-bold tracking-wider whitespace-nowrap"
      >
        <span>{timeOnly}</span>
        <span className={`collapsible ${secondsClass}`} aria-hidden={!showSeconds}>
          <span className="collapsible-inner">:{seconds}</span>
        </span>
        <span className={`collapsible ampm-suffix ${suffixClass}`} aria-hidden={!is12Hour}>
          <span className="collapsible-inner">{suffix}</span>
        </span>
      </div>
    </div>
  );
});

Clock.displayName = 'Clock';
