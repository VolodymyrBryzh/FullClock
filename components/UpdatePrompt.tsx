import React, { useEffect, useState } from 'react';
import { applyPWAUpdate, pwaEvents } from '../lib/pwa.ts';

export const UpdatePrompt: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);

  useEffect(() => {
    const handleNeedRefresh = (): void => setNeedRefresh(true);
    const handleOfflineReady = (): void => setOfflineReady(true);

    pwaEvents.addEventListener('need-refresh', handleNeedRefresh);
    pwaEvents.addEventListener('offline-ready', handleOfflineReady);

    return () => {
      pwaEvents.removeEventListener('need-refresh', handleNeedRefresh);
      pwaEvents.removeEventListener('offline-ready', handleOfflineReady);
    };
  }, []);

  useEffect(() => {
    if (!offlineReady) return;

    const timeoutId = window.setTimeout(() => setOfflineReady(false), 4000);
    return () => window.clearTimeout(timeoutId);
  }, [offlineReady]);

  if (!needRefresh && !offlineReady) return null;

  return (
    <div className="fixed top-[max(1rem,env(safe-area-inset-top))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-gray-700 bg-gray-900/95 py-2 pr-2 pl-4 text-sm text-gray-200 shadow-xl backdrop-blur">
      <span>{needRefresh ? 'Доступне оновлення' : 'Готово до роботи офлайн'}</span>
      {needRefresh && (
        <>
          <button
            type="button"
            onClick={() => void applyPWAUpdate()}
            className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-900 transition-colors hover:bg-white"
          >
            Оновити
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label="Відкласти оновлення"
            className="rounded-full px-2 py-1 text-xs text-gray-400 transition-colors hover:text-gray-200"
          >
            Пізніше
          </button>
        </>
      )}
    </div>
  );
};

UpdatePrompt.displayName = 'UpdatePrompt';
