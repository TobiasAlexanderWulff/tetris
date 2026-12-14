/** A single seed keeps each spark and lantern stable while its position changes. */
export interface Sight {
  kind: 'fireworks' | 'stars' | 'balloon';
  seed: number;
  flip: boolean;
  start: number;
}

export const duration = 4.95;

/** Shuffle one set independently from the game seed. Avoid repeats across set boundaries. */
export class Sights {
  private left: Sight['kind'][] = [];
  private last?: Sight['kind'];

  /** Supply a dedicated deterministic source for a visual test. */
  constructor(private random: () => number = Math.random) {}

  /** Pick without replacement and anchor the scene on the active game clock. */
  pick(start: number): Sight {
    if (!this.left.length) this.left = ['fireworks', 'stars', 'balloon'];
    const choices = this.left.filter((kind) => kind !== this.last);
    const kind = choices[Math.floor(this.random() * choices.length)]!;
    this.left.splice(this.left.indexOf(kind), 1);
    this.last = kind;
    return {
      start,
      kind,
      flip: this.random() < 0.5,
      seed: 1 + Math.floor(this.random() * 0x7ffffffe),
    };
  }
}

/** Keep the bag across restarts in this tab, but never carry over a running scene. */
export const sceneSights = new Sights();
