import { createRoot } from 'react-dom/client';
import type { EngineEvent } from '@tetris/core';
import { commands, marathon } from '../../../core/test/helpers/reference';
import { GameCanvas } from '../ui/GameCanvas';
import { Opening } from './Opening';
import '../styles/theme.css';

const moves = commands(marathon.turns);

/** Two real I pieces. The player supplies only the two recorded hard drops. */
class DoubleFour extends Opening {
  private aligned = false;
  private preparing = false;

  /** Stop one tick before the first four, including gravity and all prior moves. */
  constructor() {
    super({}, marathon.seed);
    this.prepare(moves, 1, 4495);
  }

  /** Skip the sound of the automatic alignment while preserving the player's own rotations. */
  override subscribe(listener: (event: EngineEvent) => void) {
    return super.subscribe((event) => {
      if (!this.preparing) listener(event);
    });
  }

  /** After the first success, play the next 43 recorded steps and wait at tick 4539. */
  override update(ms: number) {
    if (this.waiting) return;
    super.update(ms);
    if (this.aligned) return;
    const state = this.getSnapshot();
    if (state.linesClearedTotal === 4 && state.active?.id === 'I') {
      this.aligned = true;
      this.preparing = true;
      this.prepare(moves, 4497, 4539);
      this.preparing = false;
    }
  }
}

/** Reproduce the four straight single clears from the original combo study. */
class Singles extends Opening {
  /** Rotate and shift each piece using default game rules before handing over the board. */
  constructor() {
    super({}, 22864);
    const turns = [
      [0, 4],
      [0, -4],
      [2, 4],
      [1, 2],
      [3, -2],
      [3, -2],
      [1, 4],
      [3, -3],
      [0, 2],
      [0, 4],
      [3, 5],
      [1, -4],
      [3, -2],
    ] as const;
    for (const [rotations, shift] of turns) {
      for (let i = 0; i < rotations; i++) this.move('RotateCW');
      for (let i = 0; i < Math.abs(shift); i++) this.move(shift < 0 ? 'MoveLeft' : 'MoveRight');
      this.move('HardDrop');
    }
    this.prepare(new Map(), 1, 121);
  }

  /** Apply exactly one legal move per simulation tick. */
  private move(type: 'RotateCW' | 'MoveLeft' | 'MoveRight' | 'HardDrop') {
    this.enqueueInput({ type, at: 0 });
    this.update(1000 / 60);
  }
}

const singles = location.hash === '#singles';
let retry: (() => void) | undefined;

/** Keep keyboard retries outside the production entry, reusing the normal audio provider. */
function practice(restart: () => void) {
  const engine = singles ? new Singles() : new DoubleFour();
  retry = () => {
    if (engine.getSnapshot().linesClearedTotal >= (singles ? 4 : 8)) restart();
  };
  return engine;
}

window.addEventListener('keydown', (event) => {
  if (
    event.code === 'Enter' &&
    !event.defaultPrevented &&
    !event.repeat &&
    event.target instanceof HTMLCanvasElement
  )
    retry?.();
});
createRoot(document.getElementById('root')!).render(<GameCanvas practice={practice} />);
