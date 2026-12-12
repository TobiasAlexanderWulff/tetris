import type { Snapshot, Vec2 } from '@tetris/core';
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

    // Background
    ctx.clearRect(0, 0, this.width, this.height);
    ctx.fillStyle = this.palette.bg;
    ctx.fillRect(0, 0, this.width, this.height);

    const layout = computeBoardLayout(this.width, this.height, s.width, s.heightVisible, 0);

    // Grid lines
    ctx.strokeStyle = this.palette.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x <= layout.cols; x++) {
      const px = layout.ox + x * layout.cell + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, layout.oy + 0.5);
      ctx.lineTo(px, layout.oy + layout.bh + 0.5);
      ctx.stroke();
    }
    for (let y = 0; y <= layout.rows; y++) {
      const py = layout.oy + y * layout.cell + 0.5;
      ctx.beginPath();
      ctx.moveTo(layout.ox + 0.5, py);
      ctx.lineTo(layout.ox + layout.bw + 0.5, py);
      ctx.stroke();
    }

    /** Give placed cells a bevel and the projected landing a hollow, contrasting face. */
    const drawCell = (x: number, y: number, color: string, ghost = false) => {
      if (x < 0 || x >= layout.cols || y < 0 || y >= layout.rows) return;
      const left = layout.ox + x * layout.cell + 1;
      const top = layout.oy + y * layout.cell + 1;
      const size = Math.max(1, layout.cell - 2);
      const rim = Math.max(1, Math.round(size * 0.09));
      ctx.fillStyle = color;
      ctx.globalAlpha = ghost ? 0.8 : 1;
      ctx.fillRect(left, top, size, size);
      if (ghost) {
        ctx.fillStyle = this.palette.bg;
        ctx.fillRect(left + rim, top + rim, size - rim * 2, size - rim * 2);
      } else {
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = '#fff';
        ctx.fillRect(left + 1, top + 1, size - 2, rim);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = '#090724';
        ctx.fillRect(left + 1, top + size - rim - 1, size - 2, rim);
      }
      ctx.globalAlpha = 1;
    };

    // Placed board (skip buffer rows)
    const totalRows = s.heightVisible + s.bufferRows;
    for (let y = s.bufferRows; y < totalRows; y++) {
      for (let x = 0; x < layout.cols; x++) {
        const v = s.board[y * layout.cols + x];
        if (v) drawCell(x, y - s.bufferRows, colorForCellWithPalette(v, this.palette));
      }
    }

    // Ghost piece
    if (s.ghost) {
      for (const c of s.ghost as readonly Vec2[]) {
        if (c.y >= s.bufferRows) drawCell(c.x, c.y - s.bufferRows, this.palette.ghost, true);
      }
    }

    // Active piece using core shapes
    if (s.active) {
      const id = s.active.id;
      const rotation = s.active.rotation as 0 | 1 | 2 | 3;
      const offsets = TETROMINO_SHAPES[id][rotation];
      const color = pieceColor(id, this.palette);
      for (const c of offsets) {
        const ax = s.active.position.x + c.x;
        const ay = s.active.position.y + c.y;
        if (ay >= s.bufferRows) drawCell(ax, ay - s.bufferRows, color);
      }
    }

    // Effects overlay (line flash, spawn pop, particles) in same pass
    // Use performance.now() as time source for simplicity
    this.effects?.render(ctx, s, this.palette, performance.now());
  }

  dispose(): void {
    // no-op
  }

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
