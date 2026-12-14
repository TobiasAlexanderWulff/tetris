import type { CSSProperties } from 'react';
import type { FinalResult } from '../GameOverOverlay';
/** Show only completed seconds of active time. Long rounds keep their full minute count. */
export function activeTime(ms: number) {
  const seconds = Math.floor(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
/** Use a pair of square pixels at the same weight as the custom numerals. */
function Time({ value }: { value: string }) {
  const [mm, ss] = value.split(':');
  return (
    <>
      {mm}
      <span className="clock-divider">:</span>
      {ss}
    </>
  );
}

/** Preserve the priority of a failed save over rank, and of a real record over a tie. */
function Position({ data }: { data: FinalResult }) {
  if (data.error)
    return (
      <span className="save-error" role="alert">
        Score not saved.
      </span>
    );
  if (!data.rank) return <span>{data.practice ? 'Practice' : 'Marathon'}</span>;
  return (
    <span aria-label="result-rank">
      {data.personalBest ? (
        <b className="new-best" aria-label="new-highscore">
          Personal Best
        </b>
      ) : (
        'Rank'
      )}{' '}
      <b className="rank-hash">#</b>
      {data.rank}
    </span>
  );
}

/** Place the score first, keeping the final time independent of the high-score write. */
export function Summary({ data }: { data: FinalResult }) {
  const entry = data.entry;
  const points = String(entry.score).padStart(6, '0');
  const duration = activeTime(entry.durationMs ?? 0);
  return (
    <div className="final-stats">
      <h2 id="finish-heading">Game Over</h2>
      <div className="tally">
        <span>Score</span>
        <strong style={{ '--digits': points.length } as CSSProperties}>{points}</strong>
      </div>
      <dl>
        {(
          [
            ['Level', String(entry.level).padStart(2, '0')],
            ['Lines', String(entry.lines).padStart(2, '0')],
            ['Time', duration],
          ] as const
        ).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd style={{ '--digits': value.length } as CSSProperties}>
              {label === 'Time' ? <Time value={value} /> : value}
            </dd>
          </div>
        ))}
      </dl>
      <div className="placing">
        <Position data={data} />
      </div>
    </div>
  );
}

/** Show only the ten best entries with the current run highlighted by ID, even after a tie. */
export function Standings({ data }: { data: FinalResult }) {
  return (
    <div className="standings">
      <h2 id="finish-heading">Highscores</h2>
      <div className="chart-caption">
        {data.rank && data.rank > 10 ? (
          <>
            Top 10 · <span>Your rank #{data.rank}</span>
          </>
        ) : (
          <>{data.practice ? 'Practice' : 'Local'} · Top 10</>
        )}
      </div>
      <table aria-label="highscore-table">
        <thead>
          <tr>
            {['#', 'Score', 'Lines', 'Time'].map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.top.map((entry, i) => (
            <tr key={entry.id} aria-current={entry.id === data.entryId || undefined}>
              <td>{i + 1}</td>
              <td>{entry.score}</td>
              <td>{entry.lines}</td>
              <td>{activeTime(entry.durationMs ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!data.top.length && <p>{data.practice ? 'Practice run' : 'No scores yet'}</p>}
      {data.error && <p>Score not saved.</p>}
    </div>
  );
}
