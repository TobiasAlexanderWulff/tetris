import type { Snapshot } from '@tetris/core';
import type { NewHighscoreEntry } from '../highscore/types';

/** Choose a 32-bit seed for the piece sequence when creating a web round. */
export function drawSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0]!;
}

/**
 * Sum real time while playing, including time without input. Menus and pauses
 * contribute no time. The simulation's frame limit does not cap this clock.
 * Capture the final stats and the seed only once, on GameOver.
 */
export class Round {
  private startedAt: number | undefined;
  private elapsed = 0;
  private finished = false;

  /** Supply a deterministic seed and monotonic clock for replay or testing. */
  constructor(
    readonly seed = drawSeed(),
    private readonly now: () => number = () => performance.now(),
  ) {}

  /** Start or resume timing without resetting an already running interval. */
  resume(): void {
    if (!this.finished && this.startedAt === undefined) this.startedAt = this.now();
  }

  /** Read the unrounded active clock for the board and scenery, including while paused. */
  activeMs(): number {
    return (
      this.elapsed + (this.startedAt === undefined ? 0 : Math.max(0, this.now() - this.startedAt))
    );
  }

  /** Close the running interval, keeping fractions until the final submission. */
  pause(): void {
    if (this.startedAt === undefined) return;
    this.elapsed = this.activeMs();
    this.startedAt = undefined;
  }

  /** Return one storage candidate. Repeated game-over notifications cannot duplicate it. */
  finish(
    state: Pick<Snapshot, 'score' | 'linesClearedTotal' | 'level'>,
  ): NewHighscoreEntry | undefined {
    if (this.finished) return;
    this.pause();
    this.finished = true;
    return {
      mode: 'marathon',
      score: state.score,
      lines: state.linesClearedTotal,
      level: state.level,
      durationMs: Math.floor(this.elapsed),
      seed: String(this.seed),
    };
  }
}
