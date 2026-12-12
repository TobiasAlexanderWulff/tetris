import { createEngine, DEFAULT_CONFIG, type Engine, type InputEvent } from '../../src';

/** Run one fixed tick with the given commands in their original order. */
export function tick(engine: Engine, ...commands: InputEvent['type'][]): void {
  for (const type of commands) engine.enqueueInput({ type, at: 0 });
  engine.update(1000 / 60);
}

/** Set up an empty test board with the specified gaps in its bottom rows. */
export function prepareRows(engine: Engine, count: number, ...gaps: number[]): void {
  const { board, width } = engine.getSnapshot();
  board.fill(0);
  for (let offset = board.length - count * width; offset < board.length; offset += width) {
    board.fill(1, offset, offset + width);
    for (const x of gaps) board[offset + x] = 0;
  }
}

/**
 * Start at a bag boundary with either I, I (seed 3) or I, O, I (seed 23).
 * Remove the six setup placements and isolate clear points from drop bonuses.
 */
export function scoringPosition(seed: 3 | 23 = 3): Engine {
  const engine = createEngine(
    {
      gravityTable: { 0: 0 },
      scoring: { ...DEFAULT_CONFIG.scoring, softPerCell: 0, hardPerCell: 0 },
    },
    seed,
  );
  for (let i = 0; i < 6; i++) {
    tick(engine, 'HardDrop');
    prepareRows(engine, 0);
  }
  return engine;
}

/** Rotate an I at spawn, align a vertical gap with it and complete the indicated rows. */
export function clearWithI(engine: Engine, count: 1 | 2 | 3 | 4): void {
  if (engine.getSnapshot().active?.id !== 'I') throw new Error('Expected an I at the bag boundary');
  tick(engine, 'RotateCW');
  const column = engine.getSnapshot().ghost![0]!.x;
  prepareRows(engine, count, column);
  tick(engine, 'HardDrop');
}

/** Block the next spawn, leaving column zero empty to avoid unintentional clears. */
export function blockSpawn(engine: Engine): void {
  const { board, width } = engine.getSnapshot();
  for (let y = 0; y < 3; y++) board.fill(1, y * width + 1, (y + 1) * width);
}
