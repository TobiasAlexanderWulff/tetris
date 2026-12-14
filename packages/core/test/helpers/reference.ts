import type { Engine, EngineEvent, InputEvent, Snapshot } from '../../src';
import shortRun from '../../../../docs/product/referenzen/levelwechsel-613.json';
import longRun from '../../../../docs/product/referenzen/langzeit-115.json';

/** Reproducible inputs and absolute observation ticks for one default-rules game. */
interface ReferenceRun {
  seed: number;
  turns: (string | number)[][][];
  checkpoints: number[];
}

/** The last two ticks straddle the first level change. */
export const levelChange: ReferenceRun = { seed: 613, turns: shortRun, checkpoints: [270, 271] };

/** Observe both fours, the first level change, minute eight and the final lock. */
export const marathon: ReferenceRun = {
  seed: 115,
  turns: longRun,
  checkpoints: [4496, 4540, 5384, 28800, 36000],
};

/** A single retained frame, including only the events delivered on that tick. */
interface Frame {
  tick: number;
  locks: number;
  state: Snapshot;
  events: EngineEvent[];
}

/** Commands used by the two recordings, with no rule changes during playback. */
const actions = new Set<string>([
  'Hold',
  'HardDrop',
  'RotateCW',
  'RotateCCW',
  'MoveLeft',
  'MoveRight',
] satisfies InputEvent['type'][]);

/** Validate an action read from the JSON recording before enqueuing it. */
function isAction(value: unknown): value is InputEvent['type'] {
  return typeof value === 'string' && actions.has(value);
}

/** Validate the recorded commands before queuing them. Gaps are ticks with gravity only. */
export function commands(turns: ReferenceRun['turns']): Map<number, InputEvent['type']> {
  const inputs = new Map<number, InputEvent['type']>();
  let last = 0;
  for (const [tick, type] of turns.flat()) {
    if (typeof tick !== 'number' || !Number.isInteger(tick) || tick <= last) {
      throw new Error('Expected a unique tick after ' + last);
    }
    if (!isAction(type)) {
      throw new Error('Unexpected reference command at tick ' + tick);
    }
    inputs.set(tick, type);
    last = tick;
  }
  return inputs;
}

/** Drive a fresh engine with one exact simulation step per tick, independent of wall time. */
export function replay(
  engine: Engine,
  { turns, checkpoints }: ReferenceRun,
  beforeTick?: (tick: number) => void,
) {
  const inputs = commands(turns);
  const end = Math.max(...inputs.keys());
  const frames: Frame[] = [];
  const locks: number[] = [];
  const levels: number[] = [];
  const gameOvers: number[] = [];
  let tick = 0;
  let events: EngineEvent[] = [];
  const off = engine.subscribe((event) => {
    events.push(event);
    if (event.type === 'Locked') locks.push(tick);
    if (event.type === 'LevelChanged') levels.push(event.level);
    if (event.type === 'GameOver') gameOvers.push(tick);
  });
  try {
    for (tick = 1; tick <= end; tick++) {
      beforeTick?.(tick);
      const type = inputs.get(tick);
      if (type) engine.enqueueInput({ type, at: 0 });
      engine.update(1000 / 60);
      if (checkpoints.includes(tick)) {
        frames.push({ tick, locks: locks.length, state: engine.copySnapshot(), events });
      }
      events = [];
    }
    return { frames, locks, levels, gameOvers };
  } finally {
    off();
  }
}
