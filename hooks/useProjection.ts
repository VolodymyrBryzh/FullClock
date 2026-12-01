import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PROJECTION_CHANNEL,
  clearProjectionClosed,
  isProjectionMarkedClosed,
  markProjectionClosed,
  openProjectionWindow,
  placeProjectionOnExternalScreen,
  type ProjectionMessage,
  type ProjectionSnapshot,
} from '../lib/projection.ts';

export interface ProjectionControls {
  isProjecting: boolean;
  supported: boolean;
  notice: string | null;
  toggle: () => void;
  close: () => void;
}

const isSupported = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.open === 'function' &&
  typeof BroadcastChannel !== 'undefined';

/**
 * Відкриває окреме вікно проєкції, за можливості переносить його на
 * другий екран і транслює туди поточний стан годинника/таймера.
 */
export function useProjection(snapshot: ProjectionSnapshot): ProjectionControls {
  const supported = isSupported();
  const [isProjecting, setIsProjecting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const projectionRef = useRef<Window | null>(null);
  const snapshotRef = useRef(snapshot);

  useEffect(() => {
    snapshotRef.current = snapshot;
  }, [snapshot]);

  useEffect(() => {
    if (!supported) return;

    const channel = new BroadcastChannel(PROJECTION_CHANNEL);
    channelRef.current = channel;

    channel.onmessage = (event: MessageEvent<ProjectionMessage>) => {
      const message = event.data;

      if (message.type === 'ready') {
        if (isProjectionMarkedClosed()) return;
        channel.postMessage({ type: 'state', snapshot: snapshotRef.current });
        setIsProjecting(true);
      } else if (message.type === 'opened') {
        if (isProjectionMarkedClosed()) return;
        setIsProjecting(true);
      } else if (message.type === 'closed') {
        projectionRef.current = null;
        setIsProjecting(false);
      }
    };

    // Після перезавантаження головного вікна дізнаємося, чи проєкція вже відкрита.
    channel.postMessage({ type: 'discover' });

    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [supported]);

  // Кожна зміна стану одразу потрапляє у вікно проєкції.
  useEffect(() => {
    if (!isProjecting) return;
    channelRef.current?.postMessage({ type: 'state', snapshot });
  }, [isProjecting, snapshot]);

  // Страховка на випадок, якщо браузер не надіслав повідомлення про закриття.
  useEffect(() => {
    if (!isProjecting) return;

    const intervalId = window.setInterval(() => {
      const projection = projectionRef.current;
      if (projection && projection.closed) {
        projectionRef.current = null;
        setIsProjecting(false);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isProjecting]);

  useEffect(() => {
    if (!notice) return;
    const timeoutId = window.setTimeout(() => setNotice(null), 7000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  const close = useCallback((): void => {
    markProjectionClosed();
    channelRef.current?.postMessage({ type: 'close' });
    projectionRef.current = null;
    setIsProjecting(false);
  }, []);

  const toggle = useCallback((): void => {
    if (isProjecting) {
      close();
      return;
    }

    clearProjectionClosed();
    const projection = openProjectionWindow();
    if (!projection) {
      setNotice('Браузер заблокував вікно проєкції. Дозвольте спливаючі вікна й спробуйте ще раз.');
      return;
    }

    projectionRef.current = projection;
    setIsProjecting(true);
    setNotice('Вікно проєкції відкрито');

    void placeProjectionOnExternalScreen(projection).then((result) => {
      if (result === 'placed') {
        setNotice('Годинник проєктується на другий екран');
      } else if (result === 'no-secondary') {
        setNotice('Другого екрана не знайдено — перетягніть вікно на потрібний дисплей');
      } else {
        setNotice('Перетягніть вікно проєкції на другий екран і натисніть F');
      }
    });
  }, [close, isProjecting]);

  return { isProjecting, supported, notice, toggle, close };
}
