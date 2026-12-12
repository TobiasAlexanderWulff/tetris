import { describe, expect, it } from 'vitest';
import { createEngine, DEFAULT_CONFIG } from '../src';
import { INITIAL_PROGRESS, scorePlacement } from '../src/game/scoring';
import { clearWithI, prepareRows, scoringPosition, tick } from './helpers/position';

describe('Drop bonuses', () => {
  it('awards two points for each hard-dropped cell, once per lock', () => {
    const engine = createEngine({}, 5);
    expect(engine.getSnapshot().active?.id).toBe('O');
    tick(engine, 'HardDrop');
    // The O starts in the two buffer rows and drops 20 cells. The T lands on it.
    expect(engine.getSnapshot()).toMatchObject({ score: 40, linesClearedTotal: 0 });
    tick(engine, 'HardDrop');
    expect(engine.getSnapshot().score).toBe(40 + 18 * 2);
  });

  it('combines soft and hard drop distances without counting either twice', () => {
    const engine = createEngine({ gravityTable: { 0: 3 } }, 5);
    tick(engine, 'SoftDropStart');
    tick(engine);
    tick(engine);
    expect(engine.getSnapshot().active?.position.y).toBe(3);
    expect(engine.getSnapshot().score).toBe(0);
    tick(engine, 'SoftDropStop', 'HardDrop');
    expect(engine.getSnapshot().score).toBe(3 + 17 * 2);
  });
});

describe('Line clears, combos and levels without drop points', () => {
  it.each([
    [1, 100],
    [2, 300],
    [3, 500],
    [4, 800],
  ] as const)('awards %i cleared rows exactly %i points', (count, score) => {
    const engine = scoringPosition();
    expect(engine.getSnapshot()).toMatchObject({ score: 0, level: 0, linesClearedTotal: 0 });
    clearWithI(engine, count);
    expect(engine.getSnapshot()).toMatchObject({ score, level: 0, linesClearedTotal: count });
  });

  it('stacks the first combo bonus on the second consecutive four-line clear', () => {
    const engine = scoringPosition();
    clearWithI(engine, 4);
    expect(engine.getSnapshot().score).toBe(800);
    clearWithI(engine, 4);
    expect(engine.getSnapshot()).toMatchObject({ score: 2050, linesClearedTotal: 8 });
  });

  it('a placement without a clear breaks the combo but preserves back-to-back', () => {
    const engine = scoringPosition(23);
    clearWithI(engine, 4);
    tick(engine, 'HardDrop');
    expect(engine.getSnapshot().score).toBe(800);
    clearWithI(engine, 4);
    expect(engine.getSnapshot().score).toBe(800 + 1200);
  });

  it('a single interrupts back-to-back but extends the combo', () => {
    const engine = scoringPosition(23);
    clearWithI(engine, 4);
    prepareRows(engine, 1, 4, 5); // O
    tick(engine, 'HardDrop');
    expect(engine.getSnapshot().score).toBe(800 + 150);
    clearWithI(engine, 4);
    expect(engine.getSnapshot().score).toBe(800 + 150 + 900);
  });

  it('advances to level one on the tenth line, keeping points and lines', () => {
    const engine = scoringPosition();
    clearWithI(engine, 4);
    clearWithI(engine, 4);
    prepareRows(engine, 1, 4, 5); // Z
    tick(engine, 'HardDrop');
    expect(engine.getSnapshot()).toMatchObject({ score: 2250, linesClearedTotal: 9, level: 0 });
    prepareRows(engine, 1, 4); // T
    tick(engine, 'HardDrop');
    expect(engine.getSnapshot()).toMatchObject({ score: 2500, linesClearedTotal: 10, level: 1 });
  });
});

describe('Configured scoring', () => {
  it('uses the supplied level interval, multiplier, combo and drop values', () => {
    const rules = {
      ...DEFAULT_CONFIG.scoring,
      levelLines: 5,
      b2bMultiplier: 1.25,
      comboBase: 25,
      tetris: 810,
    };
    const placement = { lines: 4, softDropCells: 0, hardDropCells: 0 };
    const first = scorePlacement(INITIAL_PROGRESS, rules, placement);
    const next = scorePlacement(first.progress, rules, {
      ...placement,
      softDropCells: 3,
      hardDropCells: 2,
    });
    expect(first.progress).toMatchObject({ score: 810, level: 0 });
    // 810 × 1.25 rounds to 1013. The bonus and the drops are added afterwards.
    expect(next).toMatchObject({
      delta: 1045,
      b2b: true,
      combo: 1,
      progress: { score: 1855, level: 1 },
    });
  });
});
