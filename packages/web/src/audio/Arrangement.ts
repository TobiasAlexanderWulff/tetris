import type { Placement } from '../game/Placement';
import { beat } from './timing';

/** Musical responses use a single voice. Quiet releases it without touching the theme. */
export type Response = 'level' | 'row' | 'T' | 'O' | 'quiet';

/** Keep the pacing of one round on active game time, independent of pauses and wall time. */
export class Arrangement {
  private lastLock?: number;
  private nextShape = 0;
  private quietUntil = 0;

  /** Offer one response to the music clock. Only an accepted entrance reserves the voice. */
  place(
    event: Placement,
    time: number,
    motifs: boolean,
    play: (kind: Response) => number | undefined,
  ) {
    const gap = time - (this.lastLock ?? 0);
    const fast = this.lastLock !== undefined && gap < 0.82;
    this.lastLock = time;
    if (event.accent === 'eight') {
      this.quietUntil = time + 3.5 * beat;
      play('quiet');
      return;
    }
    if (fast || time < this.quietUntil) {
      this.quietUntil = Math.max(this.quietUntil, time + (fast ? 1.6 : 0.45));
      play('quiet');
      return;
    }
    const { piece } = event;
    let kind: Response;
    if (event.accent === 'level') kind = 'level';
    else if (event.clear) kind = 'row';
    else if (motifs && (piece === 'T' || piece === 'O') && gap >= 1.8 && time >= this.nextShape)
      kind = piece;
    else return;
    const delay = play(kind);
    if (delay === undefined) return;
    if (kind === 'T' || kind === 'O') this.nextShape = time + 10;
    return delay;
  }
}
