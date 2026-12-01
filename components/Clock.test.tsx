import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Clock } from './Clock.tsx';

describe('Clock', () => {
  it('renders 24-hour time without seconds', () => {
    render(<Clock time={new Date(2026, 0, 1, 9, 5, 7)} is12Hour={false} showSeconds={false} />);

    expect(screen.getByText('09:05')).toBeTruthy();
  });

  it('renders 12-hour time with seconds and suffix', () => {
    render(<Clock time={new Date(2026, 0, 1, 21, 5, 7)} is12Hour showSeconds />);

    expect(screen.getByText('09:05')).toBeTruthy();
    expect(screen.getByText(':07')).toBeTruthy();
    expect(screen.getByText('пп')).toBeTruthy();
  });

  it('marks hidden seconds as aria-hidden', () => {
    render(<Clock time={new Date(2026, 0, 1, 21, 5, 7)} is12Hour={false} showSeconds={false} />);

    const seconds = screen.getByText(':07');
    expect(seconds.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
