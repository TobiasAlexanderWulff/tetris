import { TileAtlas, type TileRole } from './tiles';
import type { Snapshot } from '@tetris/core';
import { TETROMINO_SHAPES } from '@tetris/core';
import { computeBoardLayout } from './layout';
import { pieceColor, colorForCellWithPalette, getPalette, type Palette } from './colors';
import type { IRenderer } from '../game/types';
import type { EffectScheduler } from '../effects/Effects';

/**
 * CanvasRenderer draws the current snapshot at the browser's animation cadence.
 * It handles HiDPI scaling, centering, and minimal batching.
 */
export class CanvasRenderer implements IRenderer {
  private readonly tiles = new TileAtlas();
  private ctx: CanvasRenderingContext2D | null;
  private width = 0;
  private height = 0;
  private dpr = 1;
  private palette: Palette;
  private effects: EffectScheduler | null = null;

  /** Bind the canvas, defaulting to the dark palette if none is supplied. */
  constructor(
    private readonly canvas: HTMLCanvasElement,
    palette?: Palette,
    private readonly now: () => number = () => performance.now(),
    private readonly backdrop?: (time: number) => void,
  ) {
    this.ctx = canvas.getContext('2d');
    this.palette = palette ?? getPalette('dark');
  }

  /** Use CSS dimensions for drawing after the host resizes the backing store. */
  resize(width: number, height: number, dpr: number): void {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Draw the entire frame from the snapshot. */
  draw(s: Snapshot): void {
    const ctx = this.ctx;
    if (!ctx) return;

    const now = this.now();
    this.backdrop?.(now);
    // Background
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.width, this.height);

    const layout = computeBoardLayout(this.width, this.height, s.width, s.heightVisible, 0);

    // Align grid lines on physical pixels, including at fractional zoom.
    const { cell, ox, oy } = layout;
    const px = (value: number) => Math.round(value * this.dpr) / this.dpr;
    const stroke = Math.max(1, Math.round(cell * this.dpr * 0.046)) / this.dpr;
    ctx.fillStyle = this.palette.grid;
    for (let i = 0; i <= layout.cols; i++)
      ctx.fillRect(px(ox + i * cell - stroke / 2), oy, stroke, layout.bh);
    for (let i = 0; i <= layout.rows; i++)
      ctx.fillRect(ox, px(oy + i * cell - stroke / 2), layout.bw, stroke);

    /** Draw cached sprites at native resolution, retaining flat edges in high contrast. */
    const drawCell = (x: number, y: number, color: string, role: TileRole = 'locked') => {
      if (x < 0 || x >= layout.cols || y < 0 || y >= layout.rows) return;
      const left = px(ox + x * cell),
        top = px(oy + y * cell);
      if (!this.palette.highContrast && typeof Path2D !== 'undefined') {
        const { canvas, pad } = this.tiles.get(color, Math.round(cell * this.dpr), role);
        ctx.drawImage(
          canvas,
          left - pad / this.dpr,
          top - pad / this.dpr,
          canvas.width / this.dpr,
          canvas.height / this.dpr,
        );
        return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(left + 1, top + 1, cell - 2, cell - 2);
      if (role === 'ghost') {
        const rim = Math.max(2, Math.round(cell * 0.11));
        ctx.fillStyle = this.palette.bg;
        ctx.fillRect(left + rim, top + rim, cell - 2 * rim, cell - 2 * rim);
      }
    };
    // Placed board (skip buffer rows)
    const totalRows = s.heightVisible + s.bufferRows;
    for (let y = s.bufferRows; y < totalRows; y++) {
      for (let x = 0; x < layout.cols; x++) {
        const v = s.board[y * layout.cols + x];
        if (v) drawCell(x, y - s.bufferRows, colorForCellWithPalette(v, this.palette));
      }
    }

    this.effects?.render(ctx, s, this.palette, now, layout);

    // Ghost piece
    if (s.ghost) {
      for (const c of s.ghost) {
        if (c.y >= s.bufferRows) drawCell(c.x, c.y - s.bufferRows, this.palette.ghost, 'ghost');
      }
    }

    // Active piece using core shapes
    if (s.active) {
      const id = s.active.id;
      const rotation = s.active.rotation;
      const offsets = TETROMINO_SHAPES[id][rotation];
      const color = pieceColor(id, this.palette);
      for (const c of offsets) {
        const ax = s.active.position.x + c.x;
        const ay = s.active.position.y + c.y;
        if (ay >= s.bufferRows) drawCell(ax, ay - s.bufferRows, color, 'active');
      }
    }
  }

  /** No external subscriptions or animation handles belong to the board. */
  dispose(): void {}

  /** Update the active palette for subsequent draws. */
  setPalette(palette: Palette): void {
    this.palette = palette;
  }

  /**
   * Attach an effects scheduler for overlay animations.
   * Pass null to remove effects.
   */
  setEffects(effects: EffectScheduler | null): void {
    this.effects = effects;
  }
}
