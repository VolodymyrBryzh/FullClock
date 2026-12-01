import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../lib/settings.ts';
import { SettingsPanel } from './SettingsPanel.tsx';

const renderPanel = () => {
  const onChange = vi.fn();
  const onClose = vi.fn();

  render(
    <SettingsPanel
      settings={DEFAULT_SETTINGS}
      wakeLockStatus="active"
      onChange={onChange}
      onClose={onClose}
    />,
  );

  return { onChange, onClose };
};

describe('SettingsPanel', () => {
  it('reports toggled settings', () => {
    const { onChange } = renderPanel();

    fireEvent.click(screen.getByRole('switch', { name: /Секунди/ }));
    expect(onChange).toHaveBeenCalledWith({ showSeconds: true });

    fireEvent.click(screen.getByRole('switch', { name: /12-годинний формат/ }));
    expect(onChange).toHaveBeenCalledWith({ is12Hour: true });
  });

  it('reports theme and brightness changes', () => {
    const { onChange } = renderPanel();

    fireEvent.click(screen.getByRole('button', { name: 'Бурштин' }));
    expect(onChange).toHaveBeenCalledWith({ theme: 'amber' });

    fireEvent.change(screen.getByRole('slider', { name: 'Яскравість дисплея' }), {
      target: { value: '55' },
    });
    expect(onChange).toHaveBeenCalledWith({ brightness: 0.55 });
  });

  it('shows the Wake Lock status and closes on demand', () => {
    const { onClose } = renderPanel();

    expect(screen.getByText('Екран не згасне')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Закрити налаштування' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
