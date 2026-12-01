import { registerSW } from 'virtual:pwa-register';

type UpdateServiceWorker = (reloadPage?: boolean) => Promise<void>;

let updateServiceWorker: UpdateServiceWorker | null = null;

/** Події PWA: 'need-refresh' і 'offline-ready'. */
export const pwaEvents = new EventTarget();

export function initPWA(): void {
  updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      pwaEvents.dispatchEvent(new Event('need-refresh'));
    },
    onOfflineReady() {
      pwaEvents.dispatchEvent(new Event('offline-ready'));
    },
  });
}

export async function applyPWAUpdate(): Promise<void> {
  await updateServiceWorker?.(true);
}
