import { describe, it, expect } from 'vitest';
import { createEngine } from '../src/index';

/** One fixed simulation tick in milliseconds. */
const TICK_MS = 1000 / 60;

describe('engine basic lifecycle', () => {
  it('drops the active piece at the configured gravity speed', () => {
    const fast = createEngine({ gravityTable: { 0: 1000 } }, 1);
    const slow = createEngine({ gravityTable: { 0: 1 } }, 1);
    const fastStart = fast.getSnapshot().active!.position.y;
    const slowStart = slow.getSnapshot().active!.position.y;

    fast.update(TICK_MS);
    slow.update(TICK_MS);

    expect(fast.getSnapshot().active!.position.y).toBeGreaterThan(fastStart);
    expect(slow.getSnapshot().active!.position.y).toBe(slowStart);
  });
});

describe('Snapshot lifetime', () => {
  it('lends the grid to the renderer and isolates saved frames in both directions', () => {
    const engine = createEngine({}, 5);
    const view = engine.getSnapshot();
    const saved = engine.copySnapshot();
    expect(saved).toEqual(view);
    engine.enqueueInput({ type: 'HardDrop', at: 0 });
    engine.update(TICK_MS);
    expect(view.board).toBe(engine.getSnapshot().board);
    expect(view.board.filter(Boolean)).toHaveLength(4);
    expect(saved.board.some(Boolean)).toBe(false);
    expect(saved.active?.id).toBe('O');
    expect(saved.score).toBe(0);
    saved.board.fill(7);
    expect(engine.getSnapshot().board.filter(Boolean)).toHaveLength(4);
  });
});
