import type { EngineEvent, TetrominoId } from '@tetris/core';

/** Core row indices include the hidden buffer. The combo value counts preceding clears. */
type Clear = Extract<EngineEvent, { type: 'LinesCleared' }>;

/** The second successful lock lights two lamps. Further locks top out at four. */
export function comboStep(clear?: Clear): number {
  return clear?.count && clear.combo ? Math.min(4, clear.combo + 1) : 0;
}

/** One completed lock, shared by visual feedback and sound, even on the last tick. */
export interface Placement {
  readonly type: 'Placement';
  readonly piece: TetrominoId;
  readonly clear?: Clear;
  /** New level only when this lock raised it, including when a series takes priority. */
  readonly level?: number;
  /** Rows in consecutive clearing placements, separate from the core's scoring combo. */
  readonly seriesRows: number;
  readonly accent: 'eight' | 'level' | 'clear' | 'none';
}

/** Impact and control events remain immediate. A single placement replaces the reward events. */
export type PresentationEvent =
  | Exclude<EngineEvent, { type: 'ScoreChanged' | 'LinesCleared' | 'LevelChanged' }>
  | Placement;

/** Details between Locked and the following spawn or game over in the same event stream. */
interface PendingLock {
  piece: TetrominoId;
  clear?: Clear;
  level?: number;
}

/**
 * Create one listener per round. Read piece identities from the ordered stream because a
 * snapshot at delivery time may already describe a later placement in the same tick.
 */
export function createPresentationHandler(
  publish: (event: PresentationEvent) => void,
  initialPiece?: TetrominoId,
): (event: EngineEvent) => void {
  let active = initialPiece;
  let pending: PendingLock | undefined;
  let seriesRows = 0;
  let previousRows = 0;

  /** Pick one accent while retaining all row and level details for the scene. */
  function finish(lock: PendingLock): void {
    const rows = lock.clear?.count ?? 0;
    const total = rows ? seriesRows + rows : 0;
    const reachedEight = seriesRows < 8 && total >= 8;
    const consecutiveFours = previousRows === 4 && rows === 4;
    let accent: Placement['accent'] = 'none';
    if (reachedEight || consecutiveFours) accent = 'eight';
    else if (lock.level !== undefined) accent = 'level';
    else if (rows) accent = 'clear';

    seriesRows = total;
    previousRows = rows;
    publish({ type: 'Placement', ...lock, seriesRows, accent });
  }

  return (event) => {
    switch (event.type) {
      case 'Locked':
        if (active) pending = { piece: active };
        break;
      case 'LevelChanged':
        if (pending) pending.level = event.level;
        return;
      case 'LinesCleared':
        if (pending) pending.clear = event;
        return;
      case 'ScoreChanged':
        return;
      case 'PieceSpawned':
      case 'GameOver':
        if (pending) finish(pending);
        pending = undefined;
        active = event.type === 'PieceSpawned' ? event.id : undefined;
        break;
    }
    publish(event);
  };
}
