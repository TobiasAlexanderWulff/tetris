/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import { SettingsProvider, defaultSettings } from '../../state/settings';
import { returnKey } from '../../state/returnPreferences';
import { sampleBoard } from '../../renderer/gallery/sample';
import { SettingsModal } from '../SettingsModal';
import { encodeId } from '@tetris/core';

const key = 'tetris:settings:v1';

/** Mount the ordinary settings page and enter the gallery using its visible trigger. */
function open() {
  render(
    <SettingsProvider>
      <SettingsModal onClose={vi.fn()} />
    </SettingsProvider>,
  );
  fireEvent.click(screen.getByRole('tab', { name: 'Display' }));
  const trigger = screen.getByRole('button', { name: /^Background/ });
  fireEvent.click(trigger);
  return trigger;
}

/** Press a key in the active layer, never on a hidden game control. */
function press(key: string) {
  fireEvent.keyDown(document.activeElement!, { key });
}

describe('Background gallery', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('uses a fresh fixed sample with a legal O landing on top of the T', () => {
    const sample = sampleBoard();
    expect(sample.active).toMatchObject({ id: 'O', position: { x: 4, y: 2 } });
    expect(sample.ghost).toContainEqual({ x: 4, y: 16 });
    expect(sample.board[174]).toBe(encodeId('T'));
    sample.board.fill(0);
    expect(sampleBoard().board[174]).toBe(encodeId('T'));
  });

  it('keeps focus and the saved check separate from browsing and discards a preview on Escape', () => {
    const trigger = open();
    const saved = screen.getByRole('radio', { name: 'Dachkonzert' });
    expect(document.activeElement).toBe(saved);
    press('ArrowLeft');
    const last = screen.getByRole('radio', { name: 'Minimal' });
    expect(document.activeElement).toBe(last);
    expect(last.getAttribute('aria-checked')).toBe('true');
    expect(saved.getAttribute('aria-current')).toBe('true');
    expect(last.getAttribute('aria-current')).toBeNull();
    press('Home');
    press('ArrowDown');
    expect(screen.getByRole('img', { name: 'Sample board · Fensterplatz' })).toBeTruthy();
    press('Escape');
    expect(document.activeElement).toBe(trigger);
    expect(localStorage.getItem(key)).toBeNull();
    fireEvent.click(trigger);
    expect(screen.getByRole('radio', { checked: true }).textContent).toBe('Dachkonzert');
  });

  it('saves one setting and leaves the onboarding flag and highscore bytes alone', () => {
    const old = { ...defaultSettings(), pieceMotifs: false, mouseControls: true, das: 212 };
    const unrelated = {
      'tetris:touch-onboarding:v1': 'dismissed',
      'tetris.v1.highscores.marathon': '[{"score":123}]',
    };
    localStorage.setItem(key, JSON.stringify(old));
    for (const [name, value] of Object.entries(unrelated)) localStorage.setItem(name, value);
    const trigger = open();
    const save = vi.spyOn(Storage.prototype, 'setItem');
    press('ArrowRight');
    press('Enter');
    expect(save.mock.calls.map(([name]) => name)).toEqual([key, returnKey]);
    expect(JSON.parse(localStorage.getItem(returnKey)!)).toEqual({
      background: 'cabin',
      pieceMotifs: false,
    });
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual({ ...old, background: 'cabin' });
    expect(document.activeElement).toBe(trigger);
    for (const [name, value] of Object.entries(unrelated))
      expect(localStorage.getItem(name)).toBe(value);
  });

  it('supports choosing by name in high contrast with storage denied for the entire session', () => {
    localStorage.setItem(key, JSON.stringify({ ...defaultSettings(), theme: 'high-contrast' }));
    const trigger = open();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const gallery = screen.getByRole('dialog', { name: 'Background' });
    expect(gallery.querySelector('canvas')).toBeNull();
    fireEvent.click(within(gallery).getByRole('radio', { name: 'Minimal' }));
    fireEvent.click(within(gallery).getByRole('button', { name: 'Apply' }));
    expect(within(gallery).getByRole('status').textContent).toContain('until you reload');
    fireEvent.click(within(gallery).getByRole('button', { name: 'OK' }));
    expect(trigger.textContent).toContain('Minimal');
    fireEvent.click(trigger);
    expect(screen.getByRole('radio', { checked: true }).textContent).toBe('Minimal');
    expect(JSON.parse(localStorage.getItem(key)!).background).toBe('roof');
  });
});
