import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TimerDisplay } from './TimerDisplay.tsx';

describe('TimerDisplay', () => {
  it('shows the remaining time and running state', () => {
    render(<TimerDisplay remainingMs={65_000} isRunning />);

    expect(screen.getByText('01:05')).toBeTruthy();
    expect(screen.getByText('Таймер іде')).toBeTruthy();
  });

  it('marks a finished timer for the pulse animation', () => {
    const { container } = render(<TimerDisplay remainingMs={0} isRunning={false} />);

    expect(screen.getByText('00:00')).toBeTruthy();
    expect(screen.getByText('Завершено')).toBeTruthy();
    expect(container.querySelector('.timer-done')).not.toBeNull();
  });

  it('shows a paused state', () => {
    render(<TimerDisplay remainingMs={90_000} isRunning={false} isPaused />);

    expect(screen.getByText('01:30')).toBeTruthy();
    expect(screen.getByText('Пауза')).toBeTruthy();
  });

  it('renders the remaining-time progress', () => {
    render(<TimerDisplay remainingMs={90_000} isRunning progress={0.75} />);

    const progressbar = screen.getByRole('progressbar', { name: 'Залишок часу' });
    expect(progressbar.getAttribute('aria-valuenow')).toBe('75');
  });

  it('uses a smaller font for long timers', () => {
    const { container, rerender } = render(<TimerDisplay remainingMs={65_000} isRunning={false} />);
    const shortFont = (container.firstElementChild?.firstElementChild as HTMLElement).style
      .fontSize;

    rerender(<TimerDisplay remainingMs={3_725_000} isRunning={false} />);
    const longFont = (container.firstElementChild?.firstElementChild as HTMLElement).style.fontSize;

    expect(longFont).not.toBe(shortFont);
  });
});
