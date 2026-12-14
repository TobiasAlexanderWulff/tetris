import { TETROMINO_SHAPES, type Snapshot, type PieceState } from '@tetris/core';
import { pieceColor, type Palette } from '../renderer/colors';
import type { BoardLayout } from '../renderer/layout';
import { colors, pulse, ribbon } from './ribbon';

/** Keep only the most recent response of each kind, on the active game clock. */
export class EffectScheduler {
  private motion = true;
  private clear?: { rows: number[]; start: number };
  private spawn?: PieceState & { start: number };

  /** Switching motion modes retires pending movement without suppressing new static feedback. */
  setMotion(motion: boolean): void {
    if (this.motion === motion) return;
    this.motion = motion;
    this.clear = undefined;
    this.spawn = undefined;
  }

  /** Keep original indices including hidden rows. A lower row lights up first. */
  onLinesCleared(rows: readonly number[], start: number): void {
    if (rows.length && rows.length <= colors.length)
      this.clear = { rows: [...rows].sort((a, b) => b - a), start };
  }

  /** A brief pool of colour behind the next piece, never on top of its facets. */
  onPieceSpawned(piece: PieceState, start: number): void {
    if (this.motion) this.spawn = { ...piece, start };
  }

  /** Draw above placed cells but below both the landing outline and the live stone. */
  render(
    ctx: CanvasRenderingContext2D,
    s: Snapshot,
    palette: Palette,
    now: number,
    { cell, ox, oy, bw }: BoardLayout,
  ): void {
    if (!this.clear && !this.spawn) return;
    ctx.save();
    if (this.clear) {
      const { rows, start } = this.clear;
      const age = now - start;
      const still = !this.motion || palette.highContrast;
      if (age >= (still ? 360 : 380)) this.clear = undefined;
      else
        for (const [index, row] of rows.entries()) {
          const y = row - s.bufferRows;
          if (y < 0 || y >= s.heightVisible) continue;
          const top = oy + y * cell;
          if (still) {
            ctx.fillStyle = palette.highContrast ? palette.text : colors[rows.length - 1]![2];
            ctx.fillRect(ox, top + Math.floor(cell / 2), bw, Math.max(2, Math.round(cell * 0.1)));
          } else {
            const light = pulse(rows.length, index, age);
            if (light) ribbon(ctx, ox, top, cell, rows.length, index, light);
          }
        }
    }
    if (this.spawn) {
      const { id, rotation, position, start } = this.spawn;
      const age = now - start;
      const current = s.active;
      if (
        age >= 120 ||
        !current ||
        current.id !== id ||
        current.position.x !== position.x ||
        current.position.y !== position.y ||
        current.rotation !== rotation
      )
        this.spawn = undefined;
      else {
        const pad = cell * 0.07 * (1 - age / 120);
        ctx.fillStyle = pieceColor(id, palette);
        ctx.globalAlpha = 0.38 * (1 - age / 120);
        for (const offset of TETROMINO_SHAPES[id][rotation]) {
          const y = position.y + offset.y - s.bufferRows;
          if (y >= 0)
            ctx.fillRect(
              ox + (position.x + offset.x) * cell - pad,
              oy + y * cell - pad,
              cell + 2 * pad,
              cell + 2 * pad,
            );
        }
      }
    }
    ctx.restore();
  }
}
