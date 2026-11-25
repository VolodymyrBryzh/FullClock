import React, { useState, useEffect } from 'react';
import { useCurrentTime } from './hooks/useCurrentTime.ts';
import { Clock } from './components/Clock.tsx';
import {
  MaximizeIcon,
  MinimizeIcon,
  GithubIcon,
  ToggleTo12Icon,
  ToggleTo24Icon,
  ToggleShowSecondsIcon,
  ToggleHideSecondsIcon
} from './components/Icons.tsx';

const controlButtonClass =
  'p-3 bg-black text-gray-400 font-semibold rounded-full border border-gray-800 hover:bg-gray-950 hover:text-gray-100 hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-700/75 transition-all';

function readBooleanSetting(key: string, fallback = false): boolean {
  try {
    const stored = localStorage.getItem(key);
    return stored !== null ? JSON.parse(stored) === true : fallback;
  } catch {
    return fallback;
  }
}

function writeBooleanSetting(key: string, value: boolean): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Приватний режим або переповнене сховище — налаштування просто не збережеться.
  }
}

function App(): React.ReactNode {
  const currentTime = useCurrentTime();
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => !!document.fullscreenElement);

  // Зчитуємо початкові значення з localStorage
  const [is12Hour, setIs12Hour] = useState<boolean>(() => readBooleanSetting('clock_is_12_hour'));
  const [showSeconds, setShowSeconds] = useState<boolean>(() => readBooleanSetting('clock_show_seconds'));

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error('Не вдалося перемкнути повноекранний режим:', error);
    }
  };

  const handleToggleFormat = () => {
    setIs12Hour((prev) => {
      const newValue = !prev;
      writeBooleanSetting('clock_is_12_hour', newValue);
      return newValue;
    });
  };

  const handleToggleSeconds = () => {
    setShowSeconds((prev) => {
      const newValue = !prev;
      writeBooleanSetting('clock_show_seconds', newValue);
      return newValue;
    });
  };

  return (
    <main className="min-h-screen bg-black text-gray-100 flex flex-col items-center justify-center font-sans antialiased relative">
      <Clock time={currentTime} is12Hour={is12Hour} showSeconds={showSeconds} />

      {/* Кнопка-посилання на GitHub */}
      <a
        href="https://github.com/VolodymyrBryzh/FullClock"
        target="_blank"
        rel="noopener noreferrer"
        className={`absolute bottom-5 left-5 z-10 ${controlButtonClass}`}
        title="Відкрити GitHub репозиторій"
        aria-label="Відкрити GitHub репозиторій"
      >
        <GithubIcon />
      </a>

      {/* Панель керування у правому кутку */}
      <div className="absolute bottom-5 right-5 z-10 flex gap-3">
        {/* Кнопка перемикання секунд */}
        <button
          type="button"
          onClick={handleToggleSeconds}
          className={controlButtonClass}
          title={showSeconds ? "Вимкнути показ секунд" : "Увімкнути показ секунд"}
          aria-label={showSeconds ? "Вимкнути показ секунд" : "Увімкнути показ секунд"}
          aria-pressed={showSeconds}
        >
          {showSeconds ? <ToggleHideSecondsIcon /> : <ToggleShowSecondsIcon />}
        </button>

        {/* Кнопка перемикання 12/24 */}
        <button
          type="button"
          onClick={handleToggleFormat}
          className={controlButtonClass}
          title={is12Hour ? "Перемкнути на 24-годинний формат" : "Перемкнути на 12-годинний формат"}
          aria-label={is12Hour ? "Перемкнути на 24-годинний формат" : "Перемкнути на 12-годинний формат"}
          aria-pressed={is12Hour}
        >
          {is12Hour ? <ToggleTo24Icon /> : <ToggleTo12Icon />}
        </button>

        {/* Кнопка повноекранного режиму */}
        <button
          type="button"
          onClick={toggleFullscreen}
          className={controlButtonClass}
          title={isFullscreen ? "Вийти з повного екрану" : "На весь екран"}
          aria-label={isFullscreen ? "Вийти з повного екрану" : "На весь екран"}
        >
          {isFullscreen ? <MinimizeIcon /> : <MaximizeIcon />}
        </button>
      </div>
    </main>
  );
}

export default App;
