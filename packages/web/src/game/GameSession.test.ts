/* @vitest-environment jsdom */
import { createEngine } from '@tetris/core';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { tick } from '../../../core/test/helpers/position';
import { levelChange, marathon, replay } from '../../../core/test/helpers/reference';
import { audioEventHandler } from '../audio/events';
import { EffectScheduler } from '../effects/Effects';
import { getPalette } from '../renderer/colors';
import { Scenery } from '../renderer/Scenery';
import { backgrounds } from '../state/background';
import { defaultSettings } from '../state/settings';
import { installCanvasContext } from '../test/canvas';
import { columnHeights, createGameSession } from './GameSession';
import type { Placement } from './Placement';
import { Round } from './Round';

/** Exercise the real session subscription without mounting React or submitting scores. */
function startSession(seed: number) {
  const engine = createEngine({}, seed);
  const placements: Placement[] = [];
  const sound: Placement[] = [];
  const playSfx = vi.fn();
  const playAnswer = vi.fn(() => 0.4);
  const audio = audioEventHandler({ playSfx, playAnswer });
  const onFinish = vi.fn();
  const session = createGameSession(
    document.createElement('canvas'),
    {
      onHud: vi.fn(),
      /** Keep the exact objects seen by audio to test a shared decision per lock. */
      onAudio(event, seconds, motifs) {
        if (event.type === 'Placement') sound.push(event);
        return audio(event, seconds, motifs);
      },
      onPlacement: (placement) => placements.push(placement),
      onFinish,
    },
    { round: new Round(seed), engine, sceneryCanvas: document.createElement('canvas') },
  );
  session.setPlaying(true);
  return { session, engine, placements, sound, playSfx, playAnswer, onFinish };
}

describe('Web session feedback', () => {
  it('freezes only the visible skyline before the board is reused', () => {
    const board = new Uint8Array(220);
    for (const index of [0, 19, 21, 107, 148, 212, 217]) board[index] = 4;
    const skyline = columnHeights({ board, width: 10, bufferRows: 2, heightVisible: 20 });
    board.fill(0);
    expect(skyline).toEqual([0, 20, 1, 0, 0, 0, 0, 12, 8, 0]);
  });

  beforeAll(installCanvasContext);
  afterEach(() => {
    vi.restoreAllMocks();
  });

  const runs = backgrounds.flatMap((background) =>
    [levelChange, marathon].map((run) => ({ run, background })),
  );
  it.each(runs)(
    'preserves every reference frame for seed $run.seed at $background',
    ({ run, background }) => {
      const baseline = replay(createEngine({}, run.seed), run);
      let step = 0;
      vi.spyOn(performance, 'now').mockImplementation(() => (step * 1000) / 60);
      const flash = vi.spyOn(EffectScheduler.prototype, 'onLinesCleared');
      const scene = vi.spyOn(Scenery.prototype, 'place');
      const { engine, session, placements, sound, playSfx, playAnswer, onFinish } = startSession(
        run.seed,
      );
      const settings = { ...defaultSettings(), background, animations: true };
      session.configure(settings, false, getPalette(settings.theme));
      try {
        expect(
          replay(engine, run, (index) => {
            step = index;
          }),
        ).toEqual(baseline);
        expect(placements).toHaveLength(baseline.locks.length);
        expect(sound).toHaveLength(placements.length);
        expect(scene.mock.calls.map(([event]) => event)).toEqual(placements);
        placements.forEach((placement, i) => expect(sound[i]).toBe(placement));
        expect(flash.mock.calls.map(([rows]) => rows)).toEqual(
          placements.flatMap((p) => (p.clear ? [p.clear.rows] : [])),
        );
        expect(placements.flatMap((p) => (p.level === undefined ? [] : [p.level]))).toEqual(
          baseline.levels,
        );
        if (run.seed === levelChange.seed) {
          expect(playAnswer).toHaveBeenCalledWith('level');
          expect(placements[31]).toMatchObject({
            piece: 'T',
            clear: { rows: [19] },
            level: 1,
            accent: 'level',
          });
          expect(playSfx.mock.calls.slice(-2)).toEqual([['hard_drop'], ['level_up']]);
          expect(onFinish).not.toHaveBeenCalled();
          const previous = engine.getSnapshot().active!;
          expect(previous.id).toBe('L');
          tick(engine, 'MoveLeft');
          expect(engine.getSnapshot().active?.position.x).toBe(previous.position.x - 1);
        } else {
          expect(placements.filter((p) => p.accent === 'eight')).toMatchObject([
            { piece: 'I', seriesRows: 8, clear: { count: 4, combo: 1, b2b: true } },
          ]);
          expect(placements[21]!.accent).toBe('eight');
          expect(playSfx.mock.calls.filter(([id]) => id === 'eight')).toHaveLength(1);
          const reward = playSfx.mock.calls.findIndex(([id]) => id === 'eight');
          expect(playSfx.mock.calls[reward - 1]).toEqual(['hard_drop']);
          expect(playSfx.mock.calls.at(-1)).toEqual(['hard_drop']);
          expect(onFinish).toHaveBeenCalledTimes(1);
          expect(onFinish).toHaveBeenCalledWith(
            expect.objectContaining({ score: 19266, lines: 92, level: 9, seed: '115' }),
            expect.any(Array),
          );
        }
      } finally {
        session.dispose();
      }
    },
  );

  it('cancels a held soft drop across a pause and never replays old feedback after restart', () => {
    let now = 0;
    let frame: FrameRequestCallback;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
      frame = callback;
      return 1;
    });
    const first = startSession(613);
    try {
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown' }));
      now = 110;
      frame!(now);
      const paused = first.engine.copySnapshot();
      expect(paused.active!.position.y).toBeGreaterThan(0);
      window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
      first.session.setPlaying(false);
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowDown' }));
      now += 5000;
      frame!(now);
      expect(first.engine.copySnapshot()).toEqual(paused);
      first.session.setPlaying(true);
      now += 150;
      frame!(now);
      expect(first.engine.copySnapshot()).toEqual(paused);
      expect(first.playSfx).not.toHaveBeenCalled();
      tick(first.engine, 'HardDrop');
      expect(first.placements).toHaveLength(1);
    } finally {
      first.session.dispose();
    }
    const next = startSession(115);
    try {
      tick(first.engine, 'HardDrop');
      expect(first.placements).toHaveLength(1);
      expect(first.playSfx.mock.calls).toEqual([['hard_drop']]);
      expect(next.playSfx).not.toHaveBeenCalled();
      tick(next.engine, 'HardDrop');
      expect(next.placements).toHaveLength(1);
      expect(next.playSfx.mock.calls).toEqual([['hard_drop']]);
    } finally {
      next.session.dispose();
    }
  });
});
