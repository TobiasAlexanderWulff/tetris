/* @vitest-environment jsdom */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { WebAudioAdapter } from '../audio/WebAudioAdapter';
import { installCanvasContext } from '../test/canvas';
import { GameCanvas } from './GameCanvas';

// jsdom has no AudioContext. Keep the engine, controls and audio event routing live.
vi.mock('../audio/WebAudioAdapter');

/** Send keyboard input to the element that actually has focus. */
function press(code: string, extra: KeyboardEventInit = {}) {
  const options = { code, key: code === 'Space' ? ' ' : code, ...extra };
  fireEvent.keyDown(document.activeElement ?? window, options);
  fireEvent.keyUp(document.activeElement ?? window, options);
}

/** Start the real host and enter the pause menu. */
function pause() {
  render(<GameCanvas />);
  fireEvent.click(screen.getByLabelText('Start game'));
  press('Escape');
}

/** Compare the visible scores and rendered previews without assuming a random seed. */
function gameState() {
  return ['hud', 'hold-box', 'next-queue'].map((label) => screen.getByLabelText(label).innerHTML);
}

/** Expand the keyboard group after selecting the current input page. */
function keyboard() {
  fireEvent.click(screen.getByRole('tab', { name: 'Input' }));
  fireEvent.click(screen.getByText('Keyboard'));
}
describe('Game navigation', () => {
  beforeAll(installCanvasContext);
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });
  afterEach(cleanup);

  it('ignores modifiers, Escape and unrelated keys on the start screen', () => {
    render(<GameCanvas />);
    const start = screen.getByLabelText('Start game');
    for (const code of ['ShiftLeft', 'ControlLeft', 'AltLeft', 'MetaLeft', 'Escape', 'KeyA']) {
      press(code);
      expect(screen.queryByLabelText('Start game')).toBe(start);
      expect(document.activeElement).toBe(start);
    }
  });

  it('keeps start shortcuts out of settings and shows reassigned keys in Help', () => {
    render(<GameCanvas />);
    press('Tab', { shiftKey: true });
    const help = screen.getByRole('button', { name: 'Help' });
    expect(document.activeElement).toBe(help);
    press('Tab');
    expect(document.activeElement).toBe(screen.getByLabelText('Start game'));
    const settings = screen.getByRole('button', { name: 'Settings' });
    settings.focus();
    press('Enter');
    expect(screen.getByLabelText('start-overlay')).toBeTruthy();
    fireEvent.click(settings);
    keyboard();
    fireEvent.click(screen.getByLabelText('Rebind Move Left'));
    press('KeyV');
    press('Escape');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'Help' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Keys' }));
    expect(screen.getByLabelText('KeyV').textContent).toBe('V');
    expect(screen.getByLabelText('ArrowUp')).toBeTruthy();
    expect(screen.getByLabelText('KeyX')).toBeTruthy();
    press('Escape');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Help' }));
    expect(screen.getByLabelText('start-overlay')).toBeTruthy();
  });

  it('removes all introductory content before the first move and keeps it hidden on resume', () => {
    localStorage.setItem('tetris:settings:v1', JSON.stringify({ touchControlsMode: 'on' }));
    render(<GameCanvas />);
    expect(screen.getByLabelText('touch-onboarding')).toBeTruthy();
    expect(screen.getByLabelText('board-region').querySelector('svg')).toBeTruthy();
    press('Enter');
    expect(screen.queryByLabelText('touch-onboarding')).toBeNull();
    expect(screen.getByLabelText('board-region').querySelector('svg')).toBeNull();
    fireEvent.click(screen.getByLabelText('Pause game'));
    fireEvent.click(screen.getByLabelText('resume'));
    expect(screen.queryByLabelText('touch-onboarding')).toBeNull();
  });

  it.each(['Enter', 'Space'])('starts on %s without dropping a piece', async (code) => {
    render(<GameCanvas />);
    await waitFor(() =>
      expect(screen.getByLabelText('next-queue').querySelector('rect')).toBeTruthy(),
    );
    const before = gameState();
    press(code);
    expect(screen.queryByLabelText('start-overlay')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText('Tetris board'));
    // Wait until gameplay has actually consumed a subsequent key.
    press('ShiftLeft');
    await screen.findByText('Locked');
    expect(gameState()[0]).toBe(before[0]);
  });

  it('preserves a scored game through settings, reverse Tab, help and resume', async () => {
    render(<GameCanvas />);
    fireEvent.click(screen.getByLabelText('Start game'));
    press('Space');
    await waitFor(() => expect(screen.getByLabelText('hud').textContent).toMatch(/Score[1-9]/));
    press('ShiftLeft');
    await screen.findByText('Locked');
    press('Escape');
    const before = gameState();
    expect(document.activeElement).toBe(screen.getByLabelText('resume'));
    fireEvent.click(screen.getByLabelText('open-settings'));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.queryByLabelText('restart')).toBeNull();
    expect(screen.queryByLabelText('open-help')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Sound' }));
    press('Tab', { shiftKey: true });
    expect(document.activeElement).toBe(screen.getByLabelText('close-settings'));
    press('Tab');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Sound' }));
    press('Tab', { shiftKey: true });
    fireEvent.click(document.activeElement!);
    expect(document.activeElement).toBe(screen.getByLabelText('open-settings'));
    fireEvent.click(screen.getByLabelText('open-help'));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.queryByLabelText('settings')).toBeNull();
    press('Escape');
    expect(document.activeElement).toBe(screen.getByLabelText('open-help'));
    fireEvent.click(screen.getByLabelText('resume'));
    expect(document.activeElement).toBe(screen.getByLabelText('Tetris board'));
    expect(gameState()).toEqual(before);
    press('Space');
    await waitFor(() => expect(gameState()[0]).not.toBe(before[0]));
  });

  it('requests one music transition per phase, including a confirmed restart', async () => {
    render(<GameCanvas />);
    const fade = vi.mocked(WebAudioAdapter.prototype.crossfade);
    fireEvent.pointerDown(screen.getByLabelText('Start game'));
    await waitFor(() => expect(fade).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByLabelText('Start game'));
    press('Escape');
    fireEvent.click(screen.getByLabelText('open-settings'));
    fireEvent.change(screen.getByLabelText('Master Volume'), { target: { value: '0.25' } });
    fireEvent.click(screen.getByLabelText('close-settings'));
    fireEvent.click(screen.getByLabelText('open-help'));
    press('Escape');
    press('Escape');
    press('Escape');
    fireEvent.click(screen.getByLabelText('restart'));
    fireEvent.click(screen.getByText('Confirm restart'));
    expect(fade.mock.calls.map(([track]) => track)).toEqual([
      'menu_ambient',
      'theme_main',
      'menu_ambient',
      'theme_main',
      'menu_ambient',
      'theme_main',
    ]);
    expect(WebAudioAdapter.prototype.startMusic).not.toHaveBeenCalled();
  });

  it('starts a new round directly from game over and keeps the saved record', async () => {
    render(<GameCanvas />);
    press('Enter');
    for (let drop = 0; drop < 24 && !screen.queryByLabelText('game-over'); drop++) {
      const current = gameState()[2];
      press('Space');
      await waitFor(() => {
        expect(screen.queryByLabelText('game-over') || gameState()[2] !== current).toBeTruthy();
      });
    }
    const result = await screen.findByLabelText('game-over');
    expect(result.contains(document.activeElement)).toBe(true);
    fireEvent.click(screen.getByText('Highscores'));
    press('Escape');
    expect(document.activeElement).toBe(screen.getByText('Highscores'));
    const record = screen.getByLabelText('hud').textContent?.match(/Best(\d+)/)?.[1];
    expect(Number(record)).toBeGreaterThan(0);
    fireEvent.click(screen.getByText('Play Again'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText('Tetris board'));
    const hud = screen.getByLabelText('hud');
    expect(hud.querySelector('.hud-score strong')?.textContent).toBe('0');
    expect(hud.querySelector('.hud-best strong')?.textContent).toBe(record);
    expect(vi.mocked(WebAudioAdapter.prototype.crossfade).mock.calls.map(([id]) => id)).toEqual([
      'theme_main',
      'menu_ambient',
      'theme_main',
    ]);
    press('Escape');
    expect(screen.getByLabelText('pause-overlay')).toBeTruthy();
  });

  it('cancels a pending restart on Escape or Cancel and focuses the trigger', () => {
    pause();
    const before = gameState();
    for (const method of ['Escape', 'Cancel']) {
      fireEvent.click(screen.getByLabelText('restart'));
      expect(document.activeElement).toBe(screen.getByText('Cancel'));
      if (method === 'Escape') press('Escape');
      else fireEvent.click(screen.getByText('Cancel'));
      expect(document.activeElement).toBe(screen.getByLabelText('restart'));
      expect(gameState()).toEqual(before);
    }
    press('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('closes only the current level and ignores held Escape', () => {
    pause();
    fireEvent.click(screen.getByLabelText('open-settings'));
    fireEvent.click(screen.getByRole('tab', { name: 'Scores' }));
    fireEvent.click(screen.getByLabelText('import-highscores'));
    press('Escape');
    expect(document.activeElement).toBe(screen.getByLabelText('import-highscores'));
    press('Escape', { repeat: true });
    expect(screen.getByLabelText('settings')).toBeTruthy();
    press('Escape');
    expect(document.activeElement).toBe(screen.getByLabelText('open-settings'));
    press('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('ends a rebind before closing settings and never consumes Escape after Close', () => {
    pause();
    fireEvent.click(screen.getByLabelText('open-settings'));
    keyboard();
    const before = localStorage.getItem('tetris:settings:v1');
    const action = screen.getByLabelText('Rebind Move Left');
    fireEvent.click(action);
    press('Escape');
    expect(document.activeElement).toBe(action);
    expect(action.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(action);
    fireEvent.click(screen.getByLabelText('close-settings'));
    press('Escape');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(localStorage.getItem('tetris:settings:v1')).toBe(before);
  });

  it('still accepts a modifier pressed and released on its own', () => {
    pause();
    fireEvent.click(screen.getByLabelText('open-settings'));
    keyboard();
    fireEvent.click(screen.getByLabelText('Rebind Hold'));
    press('ShiftRight', { key: 'Shift' });
    expect(screen.getByText('ShiftRight')).toBeTruthy();
    expect(screen.queryByText('ShiftLeft')).toBeNull();
  });

  it('only reassigns the last active action and releases Tab for navigation', () => {
    pause();
    fireEvent.click(screen.getByLabelText('open-settings'));
    keyboard();
    const left = screen.getByLabelText('Rebind Move Left');
    const right = screen.getByLabelText('Rebind Move Right');
    fireEvent.click(left);
    fireEvent.click(right);
    expect(left.getAttribute('aria-pressed')).toBe('false');
    press('KeyV');
    expect(screen.getByText('ArrowLeft')).toBeTruthy();
    expect(screen.getByText('KeyV')).toBeTruthy();
    fireEvent.click(left);
    fireEvent.keyDown(left, { code: 'ShiftLeft', key: 'Shift', shiftKey: true });
    fireEvent.keyDown(left, { code: 'Tab', key: 'Tab', shiftKey: true });
    expect(left.getAttribute('aria-pressed')).toBe('false');
    fireEvent.blur(left);
    screen.getByRole('tab', { name: 'Input' }).focus();
    press('Tab', { shiftKey: true });
    fireEvent.keyUp(document.activeElement!, { code: 'ShiftLeft', key: 'Shift' });
    expect(document.activeElement).toBe(screen.getByLabelText('close-settings'));
    expect(left.getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('ArrowLeft')).toBeTruthy();
  });
});
