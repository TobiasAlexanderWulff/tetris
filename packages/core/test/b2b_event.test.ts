import { describe, expect, it } from 'vitest';
import type { EngineEvent } from '../src';
import { clearWithI, prepareRows, scoringPosition, tick } from './helpers/position';

describe('Back-to-back event reporting', () => {
  it('reports the bonus and combo only on the second consecutive four-line clear', () => {
    const engine = scoringPosition();
    const events: EngineEvent[] = [];
    engine.subscribe((event) => {
      if (event.type === 'LinesCleared' || event.type === 'ScoreChanged') events.push(event);
    });
    clearWithI(engine, 4);
    clearWithI(engine, 4);
    expect(events).toMatchObject([
      { type: 'ScoreChanged', delta: 800, score: 800 },
      { type: 'LinesCleared', count: 4, b2b: false, combo: 0 },
      { type: 'ScoreChanged', delta: 1250, score: 2050 },
      { type: 'LinesCleared', count: 4, b2b: true, combo: 1 },
    ]);
  });

  it('reports one level change at ten lines, before the clear and next spawn', () => {
    const engine = scoringPosition();
    const events: EngineEvent[] = [];
    engine.subscribe((event) => events.push(event));
    clearWithI(engine, 4);
    clearWithI(engine, 4);
    prepareRows(engine, 1, 4, 5);
    tick(engine, 'HardDrop');
    expect(events.some((e) => e.type === 'LevelChanged')).toBe(false);
    prepareRows(engine, 1, 4);
    tick(engine, 'HardDrop');
    expect(events.slice(-4)).toMatchObject([
      { type: 'ScoreChanged', score: 2500 },
      { type: 'LevelChanged', level: 1 },
      { type: 'LinesCleared', count: 1, b2b: false, combo: 3 },
      { type: 'PieceSpawned' },
    ]);
  });
});
