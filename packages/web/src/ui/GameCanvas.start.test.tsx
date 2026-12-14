/* @vitest-environment jsdom */
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { clearWithI, scoringPosition } from '../../../core/test/helpers/position';
import * as host from '../game/GameHost';
import { GameCanvas } from './GameCanvas';
import { installCanvasContext } from '../test/canvas';

// Track renders of the next queue to detect per-frame rerenders.
const nextQueueSpy = vi.hoisted(() => ({ renders: 0 }));

vi.mock('./NextQueue', () => ({
  NextQueue: () => {
    nextQueueSpy.renders += 1;
    return null;
  },
}));

describe('GameCanvas start interaction', () => {
  beforeEach(() => {
    localStorage.clear();
    nextQueueSpy.renders = 0;
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  beforeAll(installCanvasContext);

  it('announces line clears and combos outside the board with animations off', () => {
    localStorage.setItem('tetris:settings:v1', JSON.stringify({ animations: false }));
    const engine = scoringPosition();
    vi.spyOn(host, 'createDefaultEngine').mockReturnValueOnce(engine);
    render(<GameCanvas />);
    fireEvent.click(screen.getByLabelText('Start game'));

    act(() => clearWithI(engine, 1));
    expect(screen.getByText('Single')).toBeTruthy();
    act(() => clearWithI(engine, 2));

    const messages = screen.getByText('Double').closest('[aria-live="polite"]');
    expect(messages?.textContent).toContain('Combo ×2');
    expect(document.querySelectorAll('.combo-lights i')).toHaveLength(2);
    expect(screen.getByLabelText('board-region').contains(messages)).toBe(false);
  });

  it('hides start overlay when the start button is activated', async () => {
    render(<GameCanvas />);
    expect(screen.getByLabelText('start-overlay')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));

    await waitFor(() => {
      expect(screen.queryByLabelText('start-overlay')).toBeNull();
    });
  });

  it('does not render touch action buttons when touch mode is enabled', () => {
    localStorage.setItem('tetris:settings:v1', JSON.stringify({ touchControlsMode: 'on' }));

    render(<GameCanvas />);

    expect(screen.getByRole('button', { name: 'Pause game' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Hold' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rotate counterclockwise' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rotate clockwise' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Rotate 180 degrees' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Hard drop' })).toBeNull();
  });

  it('restarts immediately after confirmation without showing the start overlay', async () => {
    render(<GameCanvas />);
    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    await waitFor(() => {
      expect(screen.queryByLabelText('start-overlay')).toBeNull();
    });

    fireEvent.keyDown(window, { code: 'Escape', key: 'Escape' });
    expect(await screen.findByLabelText('pause-overlay')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'restart' }));
    expect(document.activeElement).toBe(screen.getByText('Cancel'));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm restart' }));

    await waitFor(() => {
      expect(screen.queryByLabelText('pause-overlay')).toBeNull();
      expect(screen.queryByLabelText('start-overlay')).toBeNull();
    });
    const hud = screen.getByLabelText('hud');
    expect(within(hud).getByText('Score')).toBeTruthy();
    expect(within(hud).getAllByText('0')).toHaveLength(3);
  });

  it('updates the displayed record after importing and clearing without restarting', () => {
    render(<GameCanvas />);
    fireEvent.click(screen.getByRole('button', { name: 'Start game' }));
    fireEvent.keyDown(window, { code: 'Escape', key: 'Escape' });
    fireEvent.click(screen.getByLabelText('open-settings'));
    fireEvent.click(screen.getByRole('tab', { name: 'Scores' }));
    fireEvent.click(screen.getByLabelText('import-highscores'));
    const json = JSON.stringify({
      modes: { marathon: [{ score: 321, level: 1, lines: 2, durationMs: 2000 }] },
    });
    fireEvent.change(screen.getByLabelText('Paste highscores JSON'), { target: { value: json } });
    fireEvent.click(screen.getByText('Preview'));
    fireEvent.click(screen.getByText('Merge'));
    const hud = within(screen.getByLabelText('hud'));
    expect(hud.getByText('321')).toBeTruthy();

    fireEvent.click(screen.getByLabelText('clear-highscores'));
    fireEvent.click(screen.getByText('Cancel'));
    expect(hud.getByText('321')).toBeTruthy();
    fireEvent.click(screen.getByLabelText('clear-highscores'));
    fireEvent.click(screen.getByText('Confirm deletion'));
    expect(hud.queryByText('Best')).toBeNull();
    expect(screen.queryByLabelText('pause-overlay')).toBeNull();
    fireEvent.click(screen.getByLabelText('close-settings'));
    expect(screen.getByLabelText('pause-overlay')).toBeTruthy();
  });

  it('changes the rotation rule on the same J without recreating the session', () => {
    const engine = host.createDefaultEngine({}, 43);
    const create = vi.spyOn(host, 'createDefaultEngine').mockReturnValueOnce(engine);
    render(<GameCanvas />);
    fireEvent.click(screen.getByLabelText('Start game'));
    expect(engine.getSnapshot().active).toMatchObject({ id: 'J', rotation: 0 });

    for (const enabled of [true, false]) {
      fireEvent.click(screen.getByLabelText('Pause game'));
      fireEvent.click(screen.getByLabelText('open-settings'));
      fireEvent.click(screen.getByRole('tab', { name: 'Input' }));
      fireEvent.click(screen.getByText('Movement'));
      const control = screen.getByLabelText<HTMLInputElement>('Allow 180° Rotation');
      fireEvent.click(control);
      expect(control.checked).toBe(enabled);
      fireEvent.click(screen.getByLabelText('close-settings'));
      fireEvent.click(screen.getByLabelText('resume'));
      engine.enqueueInput({ type: 'Rotate180', at: 0 });
      act(() => engine.update(17));
      // Enabling turns 0 into 2. Disabling prevents a second turn back to 0.
      expect(engine.getSnapshot().active).toMatchObject({ id: 'J', rotation: 2 });
    }
    expect(create).toHaveBeenCalledTimes(1);
  });

  it('draws and reads one snapshot per frame without rerendering unchanged previews', () => {
    const engine = host.createDefaultEngine();
    const read = vi.spyOn(engine, 'getSnapshot');
    vi.spyOn(host, 'createDefaultEngine').mockReturnValueOnce(engine);
    let time = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => time);
    const frames: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) =>
      frames.push(callback),
    );
    render(<GameCanvas />);
    fireEvent.click(screen.getByLabelText('Start game'));

    /** Drive every subscriber once, leaving new callbacks for the next frame. */
    function frame() {
      time += 17;
      act(() => {
        for (const callback of frames.splice(0)) callback(time);
      });
    }

    frame();
    const baseline = nextQueueSpy.renders;
    read.mockClear();
    for (let i = 0; i < 120; i++) frame();
    expect(nextQueueSpy.renders).toBe(baseline);
    expect(read).toHaveBeenCalledTimes(120);
    expect(frames).toHaveLength(1);
    fireEvent.keyDown(window, { code: 'ShiftLeft' });
    frame();
    expect(nextQueueSpy.renders).toBe(baseline + 1);
    expect(screen.getByText('Locked')).toBeTruthy();
  });
});
