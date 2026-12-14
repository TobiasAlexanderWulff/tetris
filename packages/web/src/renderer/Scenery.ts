import { sceneSights, duration, type Sight } from './roof/Sights';
import type { Placement } from '../game/Placement';
import { coordinates } from './roof/layout';
import { paintBackground, type Painter } from './background';
import { defaultBackground, type Background } from '../state/background';

/** One responsive background per session. The host already schedules frames and pauses its clock. */
export class Scenery {
  private painter?: Painter;
  private placeId: Background = defaultBackground;
  private observer?: ResizeObserver;
  private motion = true;
  private hidden = false;
  private lastFrame = -Infinity;
  private row = -Infinity;
  private level = -Infinity;
  private lastLock = -Infinity;
  private hush = -Infinity;
  private sight?: Sight;
  private delay = 0.34;

  /** Only remeasure the DOM after a resize. The skyline keeps its own square pixel grid. */
  constructor(
    private canvas: HTMLCanvasElement,
    private board: HTMLCanvasElement,
  ) {
    if (typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        this.painter = undefined;
      });
      this.observer.observe(canvas);
      this.observer.observe(board);
    }
  }

  /** Drop transient reactions when switching to a still or high-contrast view. */
  configure(motion: boolean, hidden: boolean, place: Background): void {
    // Keep active reaction ages when switching places, including in the middle of a level change.
    if (place !== this.placeId) {
      this.placeId = place;
      this.painter = undefined;
    }
    if (this.hidden === hidden && this.motion === motion) return;
    this.motion = motion;
    this.sight = undefined;
    this.hidden = hidden;
    this.lastFrame = this.row = this.level = this.lastLock = this.hush = -Infinity;
  }

  /** Share one clock for row accents, the level response and the shuffled eight-row reward. */
  place(event: Placement, seconds: number, delay = 0.34): void {
    if (this.hidden || !this.motion) return;
    if (seconds - this.lastLock < 0.82) this.hush = seconds;
    this.lastLock = seconds;
    if (event.accent === 'eight') this.sight = sceneSights.pick(seconds);
    if (event.level !== undefined) {
      this.level = seconds;
      this.delay = delay;
      this.row = -Infinity;
    } else if (event.accent === 'eight') this.row = -Infinity;
    else if (event.clear && seconds - this.row > 2.09) this.row = seconds;
  }

  /** Limit background work to 30 Hz and draw a static frame once if motion is disabled. */
  draw(milliseconds: number): void {
    if (this.hidden) return;
    const time = this.motion ? milliseconds / 1000 : 0;
    if (this.sight && time - this.sight.start >= duration) this.sight = undefined;
    if (!this.painter) {
      const box = this.canvas.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const layout = coordinates(
        box.width,
        box.height,
        this.board.getBoundingClientRect().left - box.left,
      );
      this.canvas.width = layout.width;
      this.canvas.height = 360;
      const ctx = this.canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      this.painter = paintBackground(this.placeId, ctx, layout);
    } else {
      if (time - this.lastFrame < 0.032) return;
      // Minimal only changes during the corner glint. Draw one last neutral frame after it.
      if (
        this.placeId === 'minimal' &&
        this.lastFrame >= Math.max(this.level, this.sight?.start ?? -Infinity) + 2.1
      ) {
        return;
      }
    }
    this.lastFrame = time;
    this.painter(
      time,
      time - this.row,
      time - this.level,
      this.delay,
      time - this.hush,
      this.sight,
    );
  }

  /** Release the layout observer and cached artwork with the owning game session. */
  dispose(): void {
    this.observer?.disconnect();
    this.painter = undefined;
  }
}
