import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useKeyboardShortcuts } from './useKeyboardShortcuts.ts';

const pressKey = (key: string, target: EventTarget = window, init: KeyboardEventInit = {}) => {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
  });
};

describe('useKeyboardShortcuts', () => {
  it('calls the matching shortcut', () => {
    const toggleSeconds = vi.fn();
    renderHook(() => useKeyboardShortcuts({ s: toggleSeconds }));

    pressKey('s');
    expect(toggleSeconds).toHaveBeenCalledTimes(1);
  });

  it('ignores shortcuts with modifiers and unknown keys', () => {
    const toggleSeconds = vi.fn();
    renderHook(() => useKeyboardShortcuts({ s: toggleSeconds }));

    pressKey('s', window, { ctrlKey: true });
    pressKey('x');
    expect(toggleSeconds).not.toHaveBeenCalled();
  });

  it('ignores shortcuts typed into form fields', () => {
    const toggleSeconds = vi.fn();
    renderHook(() => useKeyboardShortcuts({ s: toggleSeconds }));

    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();

    pressKey('s', input);

    expect(toggleSeconds).not.toHaveBeenCalled();
    input.remove();
  });

  it('lets Space activate a focused button natively', () => {
    const toggleTimer = vi.fn();
    renderHook(() => useKeyboardShortcuts({ ' ': toggleTimer }));

    const button = document.createElement('button');
    document.body.appendChild(button);
    button.focus();

    pressKey(' ', button);

    expect(toggleTimer).not.toHaveBeenCalled();
    button.remove();
  });
});
