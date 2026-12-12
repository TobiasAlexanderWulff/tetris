import { describe, expect, it } from 'vitest';
import { createEngine, type EngineEvent } from '../src';
import { prepareRows, tick } from './helpers/position';

describe('Engine subscriptions', () => {
  it('delivers the initial spawn and the same ordered batch to both observers before returning', () => {
    const engine = createEngine({}, 5);
    const first: EngineEvent[] = [];
    const second: EngineEvent[] = [];
    const off = engine.subscribe((event) => first.push(event));
    const stop = engine.subscribe((event) => second.push(event));
    engine.update(5);
    expect(first).toHaveLength(0);
    tick(engine, 'HardDrop');
    off();
    stop();
    expect(first).toEqual([
      { type: 'PieceSpawned', id: 'O', fromHold: false },
      { type: 'HardDropped' },
      { type: 'Locked', cause: 'hardDrop' },
      { type: 'ScoreChanged', delta: 40, score: 40 },
      { type: 'PieceSpawned', id: 'T', fromHold: false },
    ]);
    expect(second).toEqual(first);
  });

  it('does not replay events from unobserved ticks or deliver after unsubscribe', () => {
    const engine = createEngine();
    tick(engine, 'HardDrop');
    const events: EngineEvent[] = [];
    const off = engine.subscribe((event) => events.push(event));
    tick(engine, 'MoveLeft');
    off();
    off();
    tick(engine, 'MoveRight');
    expect(events).toEqual([{ type: 'PieceMoved' }]);
  });

  it('stops one subscriber during a batch and keeps the others active', () => {
    const engine = createEngine();
    const first: string[] = [];
    const second: string[] = [];
    const off = engine.subscribe((event) => {
      first.push(event.type);
      off();
    });
    const stop = engine.subscribe((event) => second.push(event.type));
    tick(engine, 'MoveLeft');
    tick(engine, 'MoveRight');
    stop();
    expect(first).toEqual(['PieceSpawned']);
    expect(second).toEqual(['PieceSpawned', 'PieceMoved', 'PieceMoved']);
  });

  it('starts a new subscription on the next tick, never partway through the current batch', () => {
    const engine = createEngine({}, 5);
    const late: EngineEvent[] = [];
    const stop = engine.subscribe((event) => {
      if (event.type === 'HardDropped') engine.subscribe((e) => late.push(e));
    });
    tick(engine, 'HardDrop');
    stop();
    expect(late).toHaveLength(0);
    tick(engine, 'MoveLeft');
    expect(late).toEqual([{ type: 'PieceMoved' }]);
  });

  it('delivers each tick separately when an update spans several ticks', () => {
    const engine = createEngine({ gravityTable: { 0: 60 } });
    const positions: number[] = [];
    const stop = engine.subscribe(() => positions.push(engine.getSnapshot().active!.position.y));
    engine.update(51);
    stop();
    expect(positions).toEqual([1]);
    expect(engine.getSnapshot().active?.position.y).toBe(3);
  });

  it('delivers the final score before GameOver on the same tick', () => {
    const engine = createEngine({}, 5);
    // Leave the two spawn rows clear, then stop the O after one cell of travel.
    prepareRows(engine, 19, 0);
    const events: EngineEvent[] = [];
    const off = engine.subscribe((event) => events.push(event));
    tick(engine, 'HardDrop');
    tick(engine, 'HardDrop');
    off();
    expect(events.slice(-2)).toEqual([
      { type: 'ScoreChanged', delta: 2, score: 2 },
      { type: 'GameOver' },
    ]);
    expect(engine.getSnapshot()).toMatchObject({ active: null, score: 2 });
  });
});
