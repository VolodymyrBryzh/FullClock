import { useEffect, useRef } from 'react';

export type KeyboardShortcuts = Record<string, () => void>;

const isTypingTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;

  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
};

/**
 * Пробіл та Enter нативно активують сфокусовану кнопку чи посилання,
 * тому глобальний обробник не повинен спрацьовувати вдруге.
 */
const isActivatableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  return target.tagName === 'BUTTON' || target.tagName === 'A' || target.role === 'switch';
};

/**
 * Глобальні клавіатурні скорочення. Обробники завжди актуальні завдяки ref,
 * тому підписка на keydown не перестворюється на кожен ререндер.
 */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcuts): void {
  const shortcutsRef = useRef(shortcuts);

  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const key = event.key.toLowerCase();
      if ((key === ' ' || key === 'enter') && isActivatableTarget(event.target)) return;

      const handler = shortcutsRef.current[key];
      if (!handler) return;

      event.preventDefault();
      handler();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
