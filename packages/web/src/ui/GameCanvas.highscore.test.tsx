/* @vitest-environment jsdom */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Engine } from '@tetris/core';
import * as host from '../game/GameHost';
import { getHighscores, maybeSubmit } from '../highscore';
import { DEFAULT_PREFIX } from '../highscore/storage';
import { installCanvasContext } from '../test/canvas';
import { GameCanvas } from './GameCanvas';

vi.mock('../audio/WebAudioAdapter');

/** Capture the real web engine and control only the seed source and clock. */
function startRound() {
  let now = 1000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  const draw = vi.spyOn(crypto, 'getRandomValues').mockImplementation((values) => {
    (values as Uint32Array)[0] = 5;
    return values;
  });
  const create = vi.spyOn(host, 'createDefaultEngine');
  render(<GameCanvas />);
  now += 60_000; // Time spent on the start screen.
  fireEvent.click(screen.getByLabelText('Start game'));
  const engine: Engine = create.mock.results[0]!.value;
  return {
    engine,
    create,
    draw,
    /** Advance wall time independently from the controlled engine ticks. */
    advance(ms: number) {
      now += ms;
    },
  };
}

/** A stack with a gap leaves the O a one-cell drop and blocks the next spawn. */
function finishRound(engine: Engine) {
  const { board, width } = engine.getSnapshot();
  for (let offset = 3 * width; offset < board.length; offset += width) {
    board.fill(1, offset + 1, offset + width);
  }
  engine.enqueueInput({ type: 'HardDrop', at: 0 });
  act(() => engine.update(17));
}

describe('GameCanvas highscore integration', () => {
  beforeAll(installCanvasContext);
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('saves the final tick, seed and active time once while preserving the previous result', () => {
    maybeSubmit({ score: 50, lines: 1, level: 0, mode: 'marathon', durationMs: 17_000 });
    const [existing] = getHighscores('marathon');
    const { engine, advance, create, draw } = startRound();
    advance(10_000);
    fireEvent.click(screen.getByLabelText('Pause game'));
    fireEvent.click(screen.getByLabelText('open-settings'));
    advance(5000);
    fireEvent.click(screen.getByLabelText('close-settings'));
    fireEvent.click(screen.getByLabelText('resume'));
    advance(2000);
    finishRound(engine);
    expect(screen.getByLabelText('game-over').querySelector('.tally strong')?.textContent).toBe(
      '000002',
    );
    expect(screen.getByText('Time').nextElementSibling?.textContent).toBe('00:12');
    expect(getHighscores('marathon')).toEqual([
      existing,
      expect.objectContaining({ score: 2, lines: 0, level: 0, seed: '5', durationMs: 12_000 }),
    ]);
    expect(create).toHaveBeenCalledTimes(1);
    expect(draw).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('Play Again'));
    expect(create).toHaveBeenCalledTimes(2);
    expect(draw).toHaveBeenCalledTimes(2);
    expect(getHighscores('marathon')).toHaveLength(2);
    advance(750);
    finishRound(create.mock.results[1]!.value);
    expect(getHighscores('marathon')[1]).toMatchObject({ durationMs: 750 });
  });

  it('disconnects the discarded session before starting the next one', () => {
    const { engine, create } = startRound();
    fireEvent.click(screen.getByLabelText('Pause game'));
    fireEvent.click(screen.getByLabelText('restart'));
    fireEvent.click(screen.getByText('Confirm restart'));
    expect(create).toHaveBeenCalledTimes(2);
    // A final notification from the old engine must have no effect on the new round.
    finishRound(engine);
    expect(screen.queryByLabelText('game-over')).toBeNull();
    expect(getHighscores('marathon')).toHaveLength(0);
    expect(document.activeElement).toBe(screen.getByLabelText('Tetris board'));
  });

  it('shows a save failure without a ranking banner or a destructive repair', () => {
    const key = DEFAULT_PREFIX + '.marathon';
    localStorage.setItem(key, 'broken data');
    finishRound(startRound().engine);
    expect(screen.getByRole('alert').textContent).toContain('Score not saved.');
    expect(screen.queryByLabelText('new-highscore')).toBeNull();
    expect(screen.queryByLabelText('result-rank')).toBeNull();
    expect(localStorage.getItem(key)).toBe('broken data');
  });

  it('returns to the start screen on Escape without resuming or resubmitting the finished round', () => {
    const { engine, create } = startRound();
    finishRound(engine);
    const saved = getHighscores('marathon');
    fireEvent.keyDown(document.activeElement!, { code: 'Escape', key: 'Escape' });
    expect(screen.queryByLabelText('game-over')).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText('Start game'));
    expect(create).toHaveBeenCalledTimes(2);
    expect(saved).toHaveLength(1);
    expect(getHighscores('marathon')).toEqual(saved);
  });
});
