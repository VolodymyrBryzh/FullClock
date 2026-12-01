export interface ClockParts {
  hours: string;
  minutes: string;
  seconds: string;
  suffix: string;
}

export interface ClockFontSize {
  widthVw: number;
  heightVh: number;
}

const pad = (value: number): string => value.toString().padStart(2, '0');

const dateFormatter = new Intl.DateTimeFormat('uk-UA', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/**
 * Розкладає дату на частини для відображення годинника.
 * 12-годинний формат додає український суфікс «дп»/«пп».
 */
export function getClockParts(date: Date, is12Hour: boolean): ClockParts {
  let hours = date.getHours();
  const suffix = is12Hour ? (hours >= 12 ? 'пп' : 'дп') : '';

  if (is12Hour) {
    hours %= 12;
    if (hours === 0) hours = 12;
  }

  return {
    hours: pad(hours),
    minutes: pad(date.getMinutes()),
    seconds: pad(date.getSeconds()),
    suffix,
  };
}

/** Повний текст годинника — зручно для aria-label і тестів. */
export function formatClock(date: Date, is12Hour: boolean, showSeconds: boolean): string {
  const { hours, minutes, seconds, suffix } = getClockParts(date, is12Hour);
  const base = `${hours}:${minutes}${showSeconds ? `:${seconds}` : ''}`;
  return suffix ? `${base} ${suffix}` : base;
}

/** Дата під годинником: «Вівторок, 1 грудня». */
export function formatDate(date: Date): string {
  const formatted = dateFormatter.format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Формат зворотного відліку: MM:SS, а для годин — H:MM:SS.
 * Округлення вгору, щоб 4:59.2 показувалось як 05:00, а не 04:59.
 */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.ceil(Math.max(0, remainingMs) / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

/**
 * Розмір шрифту годинника залежить від кількості видимих символів.
 * vw обмежує ширину, vh — висоту (щоб на ультрашироких екранах
 * цифри не виходили за межі екрана).
 */
export function getClockFontSize(is12Hour: boolean, showSeconds: boolean): ClockFontSize {
  if (showSeconds && is12Hour) return { widthVw: 12.5, heightVh: 22 };
  if (showSeconds || is12Hour) return { widthVw: 17, heightVh: 30 };
  return { widthVw: 26, heightVh: 46 };
}

export function clockFontSizeCss({ widthVw, heightVh }: ClockFontSize): string {
  return `min(${widthVw}vw, ${heightVh}vh)`;
}
