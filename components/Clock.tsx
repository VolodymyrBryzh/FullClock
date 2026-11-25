import React, { memo } from 'react';

interface ClockProps {
  time: Date;
  is12Hour: boolean;
  showSeconds: boolean;
}

// Розмір шрифту залежить від кількості видимих елементів
const getVwSize = (is12Hour: boolean, showSeconds: boolean): number => {
  if (showSeconds && is12Hour) return 12.5;
  if (showSeconds || is12Hour) return 17;
  return 26;
};

export const Clock: React.FC<ClockProps> = memo(({ time, is12Hour, showSeconds }) => {
  let hours = time.getHours();
  const isPM = hours >= 12;
  const amPmSuffix = isPM ? 'пп' : 'дп';

  if (is12Hour) {
    hours = hours % 12;
    if (hours === 0) hours = 12;
  }
  const formattedHours = hours.toString().padStart(2, '0');
  const formattedMinutes = time.getMinutes().toString().padStart(2, '0');
  const seconds = time.getSeconds().toString().padStart(2, '0');
  const timeOnly = `${formattedHours}:${formattedMinutes}`;

  const fontSize = `${getVwSize(is12Hour, showSeconds)}vw`;
  const suffixClass = is12Hour ? 'show' : 'hide';
  const secondsClass = showSeconds ? 'show' : 'hide';

  return (
    <div
      className="flex flex-col items-center justify-center select-none cursor-default text-center w-full overflow-hidden"
      role="timer"
      aria-live="off"
    >
      <div
        style={{ fontSize }}
        className="flex justify-center items-baseline font-mono tabular-nums font-bold text-gray-100 tracking-wider leading-none w-full animate-clock-enter transition-clock-size whitespace-nowrap"
      >
        <span>{timeOnly}</span>
        <span className={`collapsible ${secondsClass}`} aria-hidden={!showSeconds}>
          <span className="collapsible-inner">:{seconds}</span>
        </span>
        <span className={`collapsible ampm-suffix ${suffixClass}`} aria-hidden={!is12Hour}>
          <span className="collapsible-inner">{amPmSuffix}</span>
        </span>
      </div>
    </div>
  );
});

Clock.displayName = 'Clock';
