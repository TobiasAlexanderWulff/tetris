import { describe, expect, it, vi } from 'vitest';
import { Round } from './Round';
import { createDefaultEngine } from './GameHost';

const finalState = { score: 4321, linesClearedTotal: 42, level: 4 };

describe('Web rounds', () => {
  it('counts ten seconds before a pause and two after it, excluding menus', () => {
    let now = 42_000;
    const round = new Round(43, () => now);
    now += 60_000;
    round.resume();
    now += 10_000;
    round.pause();
    now += 5_000;
    round.resume();
    now += 2_000;
    expect(round.finish(finalState)).toEqual({
      mode: 'marathon',
      seed: '43',
      durationMs: 12_000,
      score: 4321,
      lines: 42,
      level: 4,
    });
    expect(round.finish(finalState)).toBeUndefined();
  });

  it('ignores repeated transitions and rounds down only once', () => {
    let now = 0;
    const round = new Round(0, () => now);
    round.resume();
    now = 500;
    round.resume();
    now = 1000.75;
    round.pause();
    now = 2000;
    round.pause();
    round.resume();
    now = 2001.5;
    expect(round.finish(finalState)?.durationMs).toBe(1002);
  });

  it('draws one fresh seed per round, including when the source repeats a value', () => {
    const source = vi.spyOn(crypto, 'getRandomValues').mockImplementation((values) => {
      (values as Uint32Array)[0] = 43;
      return values;
    });
    try {
      expect(new Round().seed).toBe(43);
      expect(new Round().seed).toBe(43);
      expect(source).toHaveBeenCalledTimes(2);
    } finally {
      source.mockRestore();
    }
  });

  it('replays identical seeds and commands on each tick, including the saved board', () => {
    /** Retain independent frames so comparison includes every intermediate board. */
    const play = () => {
      const engine = createDefaultEngine({ allow180: true }, 43);
      const snapshots = [engine.copySnapshot()];
      for (const type of ['Rotate180', 'MoveLeft', 'HardDrop', 'Hold', 'HardDrop'] as const) {
        engine.enqueueInput({ type, at: 0 });
        engine.update(1000 / 60);
        snapshots.push(engine.copySnapshot());
      }
      return snapshots;
    };
    const game = play();
    expect(game[0]?.active?.id).toBe('J');
    expect(game[1]?.active?.rotation).toBe(2);
    expect(game[5]!.score).toBeGreaterThan(0);
    expect(play()).toEqual(game);
  });
});
