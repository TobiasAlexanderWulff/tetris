import '../styles/results.css';
import type { HighscoreEntry } from '../highscore';

/**
 * Show the highest runs and mark the current entry by ID even when scores tie.
 */
export function HighscoreTable({
  entries,
  max = 10,
  currentId,
}: {
  entries: HighscoreEntry[];
  max?: number;
  currentId?: string;
}): JSX.Element {
  const list = (entries || []).slice(0, Math.max(0, Math.floor(max)));
  /** Format whole minutes and seconds for the duration column. */
  const fmtTime = (ms: number) => {
    const s = Math.floor(ms / 1000);
    const mm = Math.floor(s / 60)
      .toString()
      .padStart(2, '0');
    const ss = (s % 60).toString().padStart(2, '0');
    return `${mm}:${ss}`;
  };
  /** Use the local date format for a saved finish time. */
  const fmtDate = (ts: number) => {
    const d = new Date(ts || 0);
    if (!Number.isFinite(d.getTime())) return '-';
    return d.toLocaleDateString();
  };

  return (
    <table role="table" className="result-table" aria-label="highscore-table">
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col">Score</th>
          <th scope="col">Lines</th>
          <th scope="col">Level</th>
          <th scope="col">Time</th>
          <th scope="col">Date</th>
        </tr>
      </thead>
      <tbody>
        {list.length === 0 ? (
          <tr>
            <td colSpan={6} aria-label="empty-highscores">
              No highscores yet
            </td>
          </tr>
        ) : (
          list.map((e, i) => (
            <tr key={e.id} aria-current={e.id === currentId || undefined}>
              <td>{i + 1}</td>
              <td>{e.score}</td>
              <td>{e.lines}</td>
              <td>{e.level}</td>
              <td>{fmtTime(e.durationMs)}</td>
              <td>{fmtDate(e.timestamp)}</td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  );
}
