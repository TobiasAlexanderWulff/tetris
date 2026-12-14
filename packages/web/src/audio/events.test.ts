import { describe, it, expect, vi } from 'vitest';
import { createEngine } from '@tetris/core';
import { createPresentationHandler } from '../game/Placement';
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

  it('replaces the normal clear with a single four-line accent', () => {
    const playSfx = vi.fn();
    const emit = createPresentationHandler(audioEventHandler({ playSfx }), 'O');
    emit({ type: 'Locked', cause: 'hardDrop' });
    emit({ type: 'LinesCleared', count: 2, rows: [0, 1] });
    emit({ type: 'PieceSpawned', id: 'I' });
    emit({ type: 'Locked', cause: 'hardDrop' });
    emit({ type: 'LinesCleared', count: 4, rows: [0, 1, 2, 3], b2b: true, combo: 2 });
    emit({ type: 'PieceSpawned', id: 'T' });
    expect(playSfx.mock.calls).toEqual([['line_clear'], ['tetris']]);
  });

  it('plays the level accent once before the final game-over sound', () => {
    const playSfx = vi.fn();
    const emit = createPresentationHandler(audioEventHandler({ playSfx }), 'T');
    emit({ type: 'PieceRotated' });
    emit({ type: 'Locked', cause: 'hardDrop' });
    emit({ type: 'LevelChanged', level: 2 });
    emit({ type: 'LinesCleared', count: 1, rows: [21] });
    expect(playSfx.mock.calls).toEqual([['rotate']]);
    emit({ type: 'GameOver' });
    expect(playSfx.mock.calls).toEqual([['rotate'], ['level_up']]);
  });

  it('allows standalone audio to attach mid-round and disconnect cleanly', () => {
    const engine = createEngine({}, 613);
    engine.update(1000 / 60);
    const playSfx = vi.fn();
    const off = attachAudioToEngine(engine, { playSfx });
    engine.enqueueInput({ type: 'RotateCW', at: 0 });
    engine.update(1000 / 60);
    off();
    engine.enqueueInput({ type: 'HardDrop', at: 0 });
    engine.update(1000 / 60);
    expect(playSfx.mock.calls).toEqual([['rotate']]);
  });
});
