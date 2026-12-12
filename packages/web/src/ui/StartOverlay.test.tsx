/* @vitest-environment jsdom */
import { describe, it, expect, vi } from 'vitest';
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { StartOverlay } from './StartOverlay';

describe('StartOverlay', () => {
  it('offers one focused primary action and two secondary menus', () => {
    const onStart = vi.fn();
    render(<StartOverlay visible={true} onStart={onStart} />);
    expect(screen.getByLabelText('start-overlay')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Start game' });
    expect(document.activeElement).toBe(button);
    expect(screen.getByRole('button', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Help' })).toBeTruthy();
    fireEvent.click(button);
    expect(onStart).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when not visible', () => {
    const { container } = render(<StartOverlay visible={false} onStart={() => {}} />);
    expect(container.firstChild).toBeNull();
  });
});
