import { useEffect, useState } from 'react';
import type { EngineEvent } from '@tetris/core';

/** A clear and its optional combo are announced and dismissed together. */
type Clear = Extract<EngineEvent, { type: 'LinesCleared' }>;

const CLEAR_LABELS = ['', 'Single', 'Double', 'Triple', 'TETRIS!'];

/** Clear the previous timer on a new message or when the round unmounts. */
export function useLineClear() {
  const [clear, setClear] = useState<Clear>();
  useEffect(() => {
    if (!clear) return;
    const timeout = window.setTimeout(() => setClear(undefined), 1800);
    return () => window.clearTimeout(timeout);
  }, [clear]);
  return { clear, setClear };
}

/** Announce rewards in a reserved area outside the board, including without animation. */
export function StatusToasts({ clear }: { clear?: Clear }): JSX.Element {
  const label = clear?.b2b ? 'Back-to-Back TETRIS!' : CLEAR_LABELS[clear?.count ?? 0];
  return (
    <div className="game-rewards" aria-live="polite" aria-atomic="true">
      {label && <span>{label}</span>}
      {clear?.combo !== undefined && clear.combo > 0 && <span>Combo x{clear.combo + 1}</span>}
    </div>
  );
}
