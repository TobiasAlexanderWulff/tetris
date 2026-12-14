import { describe, expect, it } from 'vitest';
import { createEngine } from '../src';
import { levelChange, marathon, replay } from './helpers/reference';

describe('Recorded marathon runs', () => {
  it('clears the tenth row with T and spawns L on tick 271', () => {
    const { frames, locks, levels, gameOvers } = replay(
      createEngine({}, levelChange.seed),
      levelChange,
    );
    expect(locks).toEqual(levelChange.turns.map((turn) => turn[turn.length - 1]![0]));
    expect(levels).toEqual([1]);
    expect(gameOvers).toEqual([]);
    expect(frames).toMatchObject([
      {
        tick: 270,
        locks: 31,
        state: { score: 2342, linesClearedTotal: 9, level: 0, active: { id: 'T' } },
        events: [],
      },
      {
        tick: 271,
        locks: 32,
        state: { score: 2474, linesClearedTotal: 10, level: 1, active: { id: 'L' } },
        events: [
          { type: 'HardDropped' },
          { type: 'Locked', cause: 'hardDrop' },
          { type: 'ScoreChanged', score: 2474, delta: 132 },
          { type: 'LevelChanged', level: 1 },
          { type: 'LinesCleared', count: 1, rows: [19], combo: 0, b2b: false },
          { type: 'PieceSpawned', id: 'L', fromHold: false },
        ],
      },
    ]);
    expect(frames[0]!.state.board).not.toEqual(frames[1]!.state.board);
  });

  it('replays both fours and all nine level changes through the final lock at 10:00', () => {
    const { frames, locks, levels, gameOvers } = replay(createEngine({}, marathon.seed), marathon);
    expect(locks).toEqual(marathon.turns.map((turn) => turn[turn.length - 1]![0]));
    expect(levels).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(gameOvers).toEqual([36000]);
    expect(frames).toMatchObject([
      {
        tick: 4496,
        locks: 21,
        state: { score: 1364, linesClearedTotal: 4, level: 0, active: { id: 'I' } },
      },
      {
        tick: 4540,
        locks: 22,
        state: { score: 2650, linesClearedTotal: 8, level: 0, active: { id: 'S' } },
      },
      {
        tick: 5384,
        locks: 26,
        state: { score: 3030, linesClearedTotal: 10, level: 1, active: { id: 'L' } },
      },
      {
        tick: 28800,
        locks: 177,
        state: { score: 15068, linesClearedTotal: 70, level: 7, active: { id: 'L' } },
      },
      {
        tick: 36000,
        locks: 256,
        state: { score: 19266, linesClearedTotal: 92, level: 9, active: null },
        events: [
          { type: 'HardDropped' },
          { type: 'Locked', cause: 'hardDrop' },
          { type: 'GameOver' },
        ],
      },
    ]);
    const clears = frames
      .slice(0, 2)
      .flatMap(({ events }) => events.filter((e) => e.type === 'LinesCleared'));
    expect(clears).toEqual([
      { type: 'LinesCleared', count: 4, rows: [18, 19, 20, 21], combo: 0, b2b: false },
      { type: 'LinesCleared', count: 4, rows: [18, 19, 20, 21], combo: 1, b2b: true },
    ]);
  });
});
