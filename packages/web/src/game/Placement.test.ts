import { createEngine } from '@tetris/core';
import { describe, expect, it, vi } from 'vitest';
import { blockSpawn, tick } from '../../../core/test/helpers/position';
import { audioEventHandler } from '../audio/events';
import { createPresentationHandler, type Placement, type PresentationEvent } from './Placement';

/** Collect just the placement decisions while keeping real immediate audio dispatch. */
function record() {
  const placements: Placement[] = [];
  const playSfx = vi.fn();
  const audio = audioEventHandler({ playSfx });
  const emit = createPresentationHandler((event: PresentationEvent) => {
    audio(event);
    if (event.type === 'Placement') placements.push(event);
  });
  return { placements, playSfx, emit };
}

describe('Placement feedback', () => {
  it('uses the held replacement and both locked pieces even with one snapshot for the tick', () => {
    const engine = createEngine({}, 613);
    const { placements, playSfx, emit } = record();
    const [first, second] = engine.getSnapshot().next;
    engine.subscribe(emit);
    tick(engine, 'Hold', 'Hold', 'HardDrop', 'HardDrop');
    expect(placements.map((p) => p.piece)).toEqual([first, second]);
    expect(placements.map((p) => p.accent)).toEqual(['none', 'none']);
    expect(playSfx.mock.calls).toEqual([['hold'], ['hard_drop'], ['hard_drop']]);
  });

  it('emits no placement on an initial spawn or a failed hold that ends the game', () => {
    const engine = createEngine({}, 7);
    const { placements, playSfx, emit } = record();
    engine.subscribe(emit);
    blockSpawn(engine);
    tick(engine, 'Hold');
    expect(placements).toEqual([]);
    expect(playSfx).not.toHaveBeenCalled();
  });

  it('retains the original piece on a natural lock with a single impact', () => {
    const engine = createEngine({ gravityTable: { 0: 1000 }, lockDelayMs: 50 }, 7);
    const piece = engine.getSnapshot().active!.id;
    const { placements, playSfx, emit } = record();
    engine.subscribe(emit);
    engine.update(130);
    expect(placements).toMatchObject([{ piece, seriesRows: 0, accent: 'none' }]);
    expect(playSfx.mock.calls).toEqual([['lock']]);
  });

  it('gives two fours one shared accent while preserving the simultaneous level and rows', () => {
    const { placements, playSfx, emit } = record();
    const rows = [18, 19, 20, 21];
    emit({ type: 'PieceSpawned', id: 'I' });
    emit({ type: 'Locked', cause: 'hardDrop' });
    emit({ type: 'LinesCleared', count: 4, rows, combo: 0 });
    emit({ type: 'PieceSpawned', id: 'I' });
    playSfx.mockClear();
    emit({ type: 'Locked', cause: 'hardDrop' });
    emit({ type: 'LevelChanged', level: 1 });
    emit({ type: 'LinesCleared', count: 4, rows, combo: 1, b2b: true });
    expect(placements).toHaveLength(1);
    expect(playSfx).not.toHaveBeenCalled();
    emit({ type: 'PieceSpawned', id: 'T' });
    expect(placements).toMatchObject([
      { seriesRows: 4, accent: 'clear' },
      { seriesRows: 8, accent: 'eight', level: 1, piece: 'I', clear: { rows, combo: 1 } },
    ]);
    expect(playSfx.mock.calls).toEqual([['eight']]);
  });

  it('recognises crossing eight, later adjacent fours, and the end of a series', () => {
    const { placements, emit } = record();
    emit({ type: 'PieceSpawned', id: 'I' });
    for (const count of [3, 3, 3, 1, 4, 4, 0, 4]) {
      emit({ type: 'Locked', cause: 'hardDrop' });
      if (count) emit({ type: 'LinesCleared', count, rows: [21, 20, 19, 18].slice(0, count) });
      emit({ type: 'PieceSpawned', id: 'I' });
    }
    expect(placements.map((p) => p.seriesRows)).toEqual([3, 6, 9, 10, 14, 18, 0, 4]);
    expect(placements.filter((p) => p.accent === 'eight').map((p) => p.seriesRows)).toEqual([
      9, 18,
    ]);
  });
});
