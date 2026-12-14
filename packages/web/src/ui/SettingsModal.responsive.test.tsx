/* @vitest-environment jsdom */
import { it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { SettingsProvider } from '../state/settings';
import { SettingsModal } from './SettingsModal';

it('keeps the back action outside the scrolling settings page and opens touch preferences', () => {
  render(
    <SettingsProvider>
      <SettingsModal onClose={vi.fn()} />
    </SettingsProvider>,
  );
  const input = screen.getByRole('tab', { name: 'Input' });
  fireEvent.click(input);
  const page = screen.getByRole('tabpanel', { name: 'Input' });
  expect(page.contains(screen.getByLabelText('close-settings'))).toBe(false);
  fireEvent.click(screen.getByText('Mouse & touch'));
  expect((screen.getByLabelText('Touch Controls') as HTMLSelectElement).value).toBe('auto');
});
