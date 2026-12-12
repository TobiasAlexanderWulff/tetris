import { Icon } from './Icon';

/** Score, record and progression share the same reading order at every viewport size. */
export function HUD({
  score,
  level,
  lines,
  pb,
}: {
  score: number;
  level: number;
  lines: number;
  pb?: number;
}): JSX.Element {
  return (
    <div className="hud-panel" aria-label="hud">
      <div className="hud-score">
        <span className="game-label">Score</span>
        <strong data-long={score >= 1000000}>{score}</strong>
      </div>
      {pb !== undefined && (
        <div className="hud-best">
          <span className="game-label">
            <Icon name="trophy" /> Best
          </span>
          <strong data-long={pb >= 10000000}>{pb}</strong>
        </div>
      )}
      <div>
        <span className="game-label">Level</span>
        <strong>{level}</strong>
      </div>
      <div>
        <span className="game-label">Lines</span>
        <strong>{lines}</strong>
      </div>
    </div>
  );
}
