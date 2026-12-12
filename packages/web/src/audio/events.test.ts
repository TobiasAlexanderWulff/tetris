import { describe, it, expect, vi } from 'vitest';
import type { EngineEvent } from '@tetris/core';
import { audioEventHandler, attachAudioToEngine } from './events';

describe('Game sound effects', () => {
  it('uses a single impact on hard drops and keeps the normal lock sound', () => {
    const playSfx = vi.fn();
    const emit = audioEventHandler({ playSfx });
    emit({ type: 'HardDropped' });
    emit({ type: 'Locked', cause: 'hardDrop' });
    expect(playSfx.mock.calls).toEqual([['hard_drop']]);
    emit({ type: 'Locked', cause: 'lockDelay' });
    expect(playSfx.mock.calls).toEqual([['hard_drop'], ['lock']]);
  });

  it('only confirms a successful hold spawn', () => {
    const playSfx = vi.fn();
    const emit = audioEventHandler({ playSfx });
    emit({ type: 'PieceSpawned', id: 'S' });
    emit({ type: 'PieceSpawned', id: 'I', fromHold: true });
    emit({ type: 'PieceSpawned', id: 'J', fromHold: false });
    expect(playSfx.mock.calls).toEqual([['hold']]);
  });

  it('keeps the normal clear beneath the stronger four-line accent', () => {
    const playSfx = vi.fn();
    const emit = audioEventHandler({ playSfx });
    emit({ type: 'LinesCleared', count: 2, rows: [0, 1] });
    emit({ type: 'LinesCleared', count: 4, rows: [0, 1, 2, 3], b2b: true, combo: 2 });
    expect(playSfx.mock.calls).toEqual([['line_clear'], ['line_clear', { gain: 0.4 }], ['tetris']]);
  });

  it('maps the other game events and unsubscribes cleanly', () => {
    let listener: ((e: EngineEvent) => void) | undefined;
    const playSfx = vi.fn();
    const off = attachAudioToEngine(
      {
        /** Capture the engine subscriber until explicitly disconnected. */
        subscribe(callback) {
          listener = callback;
          return () => {
            listener = undefined;
          };
        },
      },
      { playSfx },
    );
    listener?.({ type: 'PieceRotated' });
    listener?.({ type: 'LevelChanged', level: 2 });
    listener?.({ type: 'GameOver' });
    off();
    listener?.({ type: 'PieceRotated' });
    expect(playSfx.mock.calls).toEqual([['rotate'], ['level_up'], ['game_over']]);
  });
});
