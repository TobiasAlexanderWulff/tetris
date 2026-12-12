import type { TetrominoId } from '@tetris/core';
import type { Palette } from '../renderer/colors';
import { PiecePreview } from './PiecePreview';
import { Icon } from './Icon';

/** Keep the same slot for the empty, available and locked hold states. */
export function HoldBox({
  hold,
  canHold,
  palette,
}: {
  hold: TetrominoId | null;
  canHold: boolean;
  palette: Palette;
}): JSX.Element {
  return (
    <div className="hold-box" aria-label="hold-box">
      <div className="game-label">
        Hold
        {!canHold && (
          <span className="hold-lock">
            <Icon name="lock" />
            Locked
          </span>
        )}
      </div>
      <div className="hold-slot">
        {hold ? (
          <PiecePreview id={hold} palette={palette} dim={!canHold} />
        ) : (
          <span aria-label="Empty">–</span>
        )}
      </div>
    </div>
  );
}
