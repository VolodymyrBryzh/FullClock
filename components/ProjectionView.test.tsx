import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { markProjectionClosed } from '../lib/projection.ts';
import { ProjectionView } from './ProjectionView.tsx';

describe('ProjectionView', () => {
  it('shows the closed state instead of an outdated clock', () => {
    markProjectionClosed();
    render(<ProjectionView />);

    expect(screen.getByText('Проєкцію завершено')).toBeTruthy();
    expect(screen.queryByRole('timer')).toBeNull();
  });
});
