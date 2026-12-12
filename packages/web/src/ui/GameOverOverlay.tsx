import { Icon } from './Icon';
import '../styles/results.css';
import type { HighscoreEntry } from '../highscore';
import { GameDialog } from './GameDialog';
import { HighscoreTable } from './HighscoreTable';

/**
 * GameOverOverlay shows final stats and provides a Restart action.
 *
 * Responsive behavior: when the viewport height is small, the panel
 * constrains to the available height and the inner content becomes
 * scrollable while the action buttons remain visible.
 */
export function GameOverOverlay({
  visible,
  score,
  level,
  lines,
  scoreError,
  personalBest,
  entryId,
  rank,
  top,
  onRestart,
  onClose,
}: {
  visible: boolean;
  score: number;
  level: number;
  lines: number;
  scoreError?: string;
  personalBest?: boolean;
  entryId?: string;
  rank?: number;
  top?: HighscoreEntry[];
  onRestart: () => void;
  onClose?: () => void;
}): JSX.Element | null {
  if (!visible) return null;
  return (
    <GameDialog
      name="game-over"
      title="Game Over"
      width={600}
      onDismiss={onClose}
      scrollableByKeyboard
      actions={
        <>
          <button
            type="button"
            className="overlay-action overlay-action--primary"
            onClick={onRestart}
            aria-label="restart"
          >
            <Icon name="restart" />
            Restart
          </button>
          {onClose && (
            <button
              type="button"
              className="overlay-action"
              onClick={onClose}
              aria-label="close-game-over"
            >
              Close
            </button>
          )}
        </>
      }
    >
      <div className="result-stats">
        <div>
          <span className="game-label">Score</span>
          <strong>{score}</strong>
        </div>
        <div>
          <span className="game-label">Level</span>
          <strong>{level}</strong>
        </div>
        <div>
          <span className="game-label">Lines</span>
          <strong>{lines}</strong>
        </div>
      </div>
      {scoreError ? (
        <p role="alert">Score not saved. {scoreError}</p>
      ) : (
        rank !== undefined && (
          <div className="result-rank" aria-label="result-rank">
            {personalBest && (
              <strong aria-label="new-highscore">
                <Icon name="trophy" />
                Personal best
              </strong>
            )}
            <span>Rank #{rank}</span>
          </div>
        )
      )}
      {top && top.length > 0 && (
        <>
          <h3 className="game-label">Top highscores</h3>
          <HighscoreTable entries={top} currentId={scoreError ? undefined : entryId} max={10} />
        </>
      )}
    </GameDialog>
  );
}
