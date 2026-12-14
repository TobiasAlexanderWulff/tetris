/* @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { StartOverlay } from './StartOverlay';

describe('Touch primer before play', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('only dismisses the primer when starting with touch enabled', () => {
    const start = vi.fn();
    const first = render(<StartOverlay visible touch onStart={start} />);
    expect(screen.getByText('Tap').parentElement?.textContent).toContain('Rotate');
    expect(screen.getByLabelText('down').closest('span')?.textContent).toContain('Drop');
    expect(screen.getByLabelText('up').closest('span')?.textContent).toContain('Hold');
    expect(start).not.toHaveBeenCalled();
    first.unmount();
    const second = render(<StartOverlay visible touch onStart={start} />);
    expect(screen.getByLabelText('touch-onboarding')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('Start game'));
    expect(start).toHaveBeenCalledOnce();
    second.unmount();
    render(<StartOverlay visible touch onStart={start} />);
    expect(screen.queryByLabelText('touch-onboarding')).toBeNull();
  });

  it('keeps the hint for a later touch session after keyboard play', () => {
    const first = render(<StartOverlay visible onStart={vi.fn()} />);
    expect(screen.queryByLabelText('touch-onboarding')).toBeNull();
    fireEvent.click(screen.getByLabelText('Start game'));
    first.unmount();
    render(<StartOverlay visible touch onStart={vi.fn()} />);
    expect(screen.getByLabelText('touch-onboarding')).toBeTruthy();
  });

  it('still starts with storage blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw Error('blocked');
    });
    const start = vi.fn();
    render(<StartOverlay visible touch onStart={start} />);
    fireEvent.click(screen.getByLabelText('Start game'));
    expect(start).toHaveBeenCalledOnce();
  });
});
