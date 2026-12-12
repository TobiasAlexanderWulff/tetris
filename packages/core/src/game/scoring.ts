import type { EngineConfig } from '../types';

/** Totals and streaks that carry over to the next placement. */
export interface Progress {
  readonly score: number;
  readonly linesClearedTotal: number;
  readonly level: number;
  readonly consecutiveClears: number;
  readonly lastClearWasFour: boolean;
}

/** Each placement produces a new value, so engines can share this initial value. */
export const INITIAL_PROGRESS: Progress = {
  score: 0,
  linesClearedTotal: 0,
  level: 0,
  consecutiveClears: 0,
  lastClearWasFour: false,
};

/** Counts for the piece just locked, independent of board geometry. */
interface Placement {
  readonly lines: number;
  readonly softDropCells: number;
  readonly hardDropCells: number;
}

/**
 * Compute points and event details from the same pre-lock state.
 * An empty placement ends a combo but leaves the last qualifying clear intact.
 * A smaller clear extends the combo and breaks the four-line streak.
 */
export function scorePlacement(
  previous: Progress,
  rules: EngineConfig['scoring'],
  { lines, softDropCells, hardDropCells }: Placement,
) {
  const b2b = lines === 4 && previous.lastClearWasFour;
  const base = [0, rules.single, rules.double, rules.triple, rules.tetris][lines] ?? 0;
  const clearPoints = lines === 4 ? Math.round(base * (b2b ? rules.b2bMultiplier : 1)) : base;
  const combo = lines > 0 ? previous.consecutiveClears : 0;
  const dropPoints = softDropCells * rules.softPerCell + hardDropCells * rules.hardPerCell;
  const delta = clearPoints + rules.comboBase * combo + dropPoints;
  const linesClearedTotal = previous.linesClearedTotal + lines;
  const progress: Progress = {
    score: previous.score + delta,
    linesClearedTotal,
    level: Math.floor(linesClearedTotal / rules.levelLines),
    consecutiveClears: lines > 0 ? combo + 1 : 0,
    lastClearWasFour: lines === 0 ? previous.lastClearWasFour : lines === 4,
  };
  return { progress, delta, combo, b2b };
}
