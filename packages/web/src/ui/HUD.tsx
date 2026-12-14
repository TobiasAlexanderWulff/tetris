import { Icon } from './Icon';

/** Keep leading zeroes decorative so the accessible score remains numeric. */
function digits(value: number, width: number) {
  const length = String(value).length;
  return { 'data-digits': length, 'data-pad': '0'.repeat(Math.max(0, width - length)) };
}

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
        <strong data-long={score >= 1000000} {...digits(score, 6)}>
          {score}
        </strong>
      </div>
      {pb !== undefined && (
        <div className="hud-best">
          <span className="game-label">
            <Icon name="trophy" /> Best
          </span>
          <strong data-long={pb >= 10000000} data-digits={String(pb).length}>
            {pb}
          </strong>
        </div>
      )}
      <div>
        <span className="game-label">Level</span>
        <strong {...digits(level, 2)}>{level}</strong>
      </div>
      <div>
        <span className="game-label">Lines</span>
        <strong {...digits(lines, 2)}>{lines}</strong>
      </div>
    </div>
  );
}
