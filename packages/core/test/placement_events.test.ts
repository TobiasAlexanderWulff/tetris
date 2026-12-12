import { describe, expect, it } from 'vitest';
import { createEngine, type Engine, type EngineEvent } from '../src';
import { blockSpawn } from './helpers/position';

/** Register before the first tick so the initial spawn is included. */
function record(engine: Engine): EngineEvent[] {
  const events: EngineEvent[] = [];
  engine.subscribe((event) => events.push(event));
  return events;
}

describe('Placement and spawn events', () => {
  it('identifies only successful holds, including a swap after a lock', () => {
    const engine = createEngine({ gravityTable: { 0: 0 } }, 7);
    const events = record(engine);
    for (const type of ['Hold', 'Hold', 'HardDrop', 'Hold'] as const) {
      engine.enqueueInput({ type, at: 0 });
      engine.update(17);
    }
    expect(events.filter((e) => e.type === 'PieceSpawned').map((e) => e.fromHold)).toEqual([
      false,
      true,
      false,
      true,
    ]);
    expect(events.filter((e) => e.type === 'Locked')).toEqual([
      { type: 'Locked', cause: 'hardDrop' },
    ]);
  });

  it('emits game over without a successful hold on spawn collision', () => {
    const engine = createEngine({}, 7);
    const events = record(engine);
    blockSpawn(engine);
    engine.enqueueInput({ type: 'Hold', at: 0 });
    engine.update(17);
    expect(events.some((e) => e.type === 'GameOver')).toBe(true);
    expect(events.some((e) => e.type === 'PieceSpawned' && e.fromHold)).toBe(false);
  });

  it('distinguishes a natural lock from a hard drop', () => {
    const engine = createEngine({ gravityTable: { 0: 1000 }, lockDelayMs: 50 }, 7);
    const events = record(engine);
    engine.update(130);
    expect(events).toContainEqual({ type: 'Locked', cause: 'lockDelay' });
    expect(events.some((e) => e.type === 'HardDropped')).toBe(false);
  });

  it('still identifies a hard drop when the piece is already on the ground', () => {
    const engine = createEngine({ gravityTable: { 0: 1000 }, lockDelayMs: 500 }, 7);
    const events = record(engine);
    engine.update(100);
    // The timer starts only once gravity can no longer move the piece down.
    expect(engine.getSnapshot().timers.lockMsLeft).toBeGreaterThan(0);
    engine.enqueueInput({ type: 'HardDrop', at: 100 });
    engine.update(17);
    expect(events.filter((e) => e.type === 'HardDropped' || e.type === 'Locked')).toEqual([
      { type: 'HardDropped' },
      { type: 'Locked', cause: 'hardDrop' },
    ]);
  });
});
