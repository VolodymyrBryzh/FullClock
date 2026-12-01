/**
 * Короткий тритональний сигнал завершення таймера.
 * Створюється ліниво й ніколи не кидає помилку: якщо браузер блокує звук,
 * таймер усе одно завершиться візуально.
 */
export function playAlarm(): void {
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const start = context.currentTime;

    const beep = (offset: number, duration: number): void => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0, start + offset);
      gain.gain.linearRampToValueAtTime(0.18, start + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start + offset);
      oscillator.stop(start + offset + duration);
    };

    beep(0, 0.18);
    beep(0.28, 0.18);
    beep(0.56, 0.34);

    window.setTimeout(() => {
      void context.close().catch(() => undefined);
    }, 1400);
  } catch {
    // Звук недоступний — це не критично.
  }
}
