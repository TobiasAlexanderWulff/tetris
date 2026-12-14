import { createEngine } from '@tetris/core';
import { describe, expect, it, vi } from 'vitest';
import { getPalette } from '../renderer/colors';
import { computeBoardLayout } from '../renderer/layout';
import { EffectScheduler } from './Effects';
import { pulse } from './ribbon';

/** Observe which rows and colours reach the canvas, without emulating rasterisation. */
function scene() {
  const fills = new Set<string>();
  const ctx = {
    fillStyle: '',
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    rect: vi.fn(),
    clip: vi.fn(),
    fillRect: vi.fn(() => {
      fills.add(ctx.fillStyle);
    }),
  };
  const effects = new EffectScheduler();
  const state = createEngine().copySnapshot();
  const layout = computeBoardLayout(200, 400, 10, 20);
  /** Paint one animation frame using the same geometry as the board. */
  function render(time: number, highContrast = false) {
    effects.render(
      ctx as unknown as CanvasRenderingContext2D,
      state,
      getPalette(highContrast ? 'high-contrast' : 'dark'),
      time,
      layout,
    );
  }
  return { effects, ctx, state, render, fills };
}

describe('EffectScheduler', () => {
  it.each(
    ['#42e8ff', '#a282ff', '#ff76ca', '#ffaf4c'].map((color, index) => ({
      color,
      count: index + 1,
    })),
  )('paints $count rows in $color from the bottom up', ({ count, color }) => {
    const { effects, render, ctx, fills } = scene();
    const rows = [2, 10, 18, 21].slice(-count);
    effects.onLinesCleared(rows, 0);
    render(14);
    expect(ctx.rect.mock.calls).toEqual([[0, 380, 200, 20]]);
    ctx.rect.mockClear();
    render(60);
    expect(ctx.rect.mock.calls).toEqual(
      [...rows].reverse().map((row) => [0, (row - 2) * 20, 200, 20]),
    );
    expect(fills.has(color)).toBe(true);
    ctx.fillRect.mockClear();
    render(380);
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });

  it('clips hidden rows without shifting the top visible row', () => {
    const { effects, render, ctx } = scene();
    effects.onLinesCleared([0, 2, 21], 100);
    render(115);
    expect(ctx.rect.mock.calls).toEqual([
      [0, 380, 200, 20],
      [0, 0, 200, 20],
    ]);
  });

  it('travels from the middle towards the edge and holds a four longer than a single', () => {
    expect(pulse(1, 0, 0)?.front).toBe(0);
    expect(pulse(1, 0, 100)?.front).toBeLessThan(5);
    expect(pulse(1, 0, 210)?.front).toBeGreaterThan(5);
    expect(pulse(1, 0, 275)).toBeUndefined();
    expect(pulse(4, 0, 275)).toBeDefined();
  });

  it('retires the spawn glow after movement', () => {
    const { effects, render, ctx, state } = scene();
    const active = { ...state.active!, position: { x: 4, y: 3 } };
    effects.onPieceSpawned(active, 0);
    Object.assign(state, { active });
    render(60);
    expect(ctx.fillRect).toHaveBeenCalledTimes(4);
    ctx.fillRect.mockClear();
    Object.assign(state, { active: { ...active, position: { x: 3, y: 3 } } });
    render(80);
    expect(ctx.fillRect).not.toHaveBeenCalled();
  });

  it.each([true, false])(
    'keeps a still mark in reduced motion or high contrast (contrast = %s)',
    (contrast) => {
      const { effects, render, ctx } = scene();
      effects.setMotion(contrast);
      effects.onLinesCleared([3], 0);
      render(60, contrast);
      render(300, contrast);
      expect(ctx.fillRect.mock.calls).toEqual([
        [0, 30, 200, 2],
        [0, 30, 200, 2],
      ]);
      expect(ctx.clip).not.toHaveBeenCalled();
      render(360, contrast);
      expect(ctx.fillRect).toHaveBeenCalledTimes(2);
    },
  );
});
