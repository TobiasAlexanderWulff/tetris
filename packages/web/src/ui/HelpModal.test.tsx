/* @vitest-environment jsdom */
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { SettingsProvider } from '../state/settings';
import { HelpModal } from './HelpModal';

describe('HelpModal', () => {
  afterEach(cleanup);
  it('starts on illustrated basics and cycles keyboard focus across the guide', () => {
    const onClose = vi.fn();
    render(
      <SettingsProvider>
        <HelpModal onClose={onClose} />
      </SettingsProvider>,
    );
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Basics' }));
    expect(screen.getByRole('tabpanel').querySelectorAll('svg')).toHaveLength(3);
    fireEvent.keyDown(document.activeElement!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Points' }));
    expect(screen.getByText('Back to back')).toBeTruthy();
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();
  });
  it('keeps the two directional rotations and flicks explicit', () => {
    render(
      <SettingsProvider>
        <HelpModal onClose={vi.fn()} />
      </SettingsProvider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Touch' }));
    expect(screen.getByText(/Drag left or right/)).toBeTruthy();
    expect(screen.getByText(/left half to turn left, the right half to turn right/)).toBeTruthy();
    expect(screen.getByText(/Drag down slowly and hold/)).toBeTruthy();
    expect(screen.getByText('Flick down quickly.')).toBeTruthy();
    expect(screen.getByText('Flick up quickly.')).toBeTruthy();
    expect(screen.queryByText(/tap drop|tap hold/i)).toBeNull();
  });
});
