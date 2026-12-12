import { CURRENT_VERSION, migrateEntry } from './migrations';
import type { HighscoreEntry } from './types';

/** Distinguish JSON objects from arrays and null at the import boundary. */
function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Support unversioned backups and the original numeric schema versions. */
function supported(version: unknown): boolean {
  return version === undefined || version === 0 || version === CURRENT_VERSION;
}

/** Validate the entire manifest before reading or writing any local leaderboard. */
export function parseManifest(json: string): Record<string, HighscoreEntry[]> {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new Error('Invalid JSON. Paste the complete highscore export.');
  }
  if (!isObject(data) || !isObject(data.modes) || !Object.keys(data.modes).length) {
    throw new Error('No highscore lists found. Expected a modes object.');
  }
  if (!supported(data.version)) throw new Error('Unsupported highscore version.');
  return Object.fromEntries(
    Object.entries(data.modes).map(([mode, rows]) => [mode, validateEntries(mode, rows)]),
  );
}

/** Reject a whole list if even one row would be lost during migration. */
export function validateEntries(mode: string, rows: unknown): HighscoreEntry[] {
  if (!mode || mode.trim() !== mode) throw new Error('Invalid highscore mode name.');
  if (!Array.isArray(rows)) throw new Error(`${mode} requires a list of highscores.`);
  return rows.map((row: unknown, index) => {
    const entry = isObject(row) ? validateEntry(mode, row) : null;
    if (!entry) throw new Error(`${mode}, entry ${index + 1} is invalid.`);
    return entry;
  });
}

/** Allow legacy numeric strings and missing identity fields, never invalid ones. */
function validateEntry(mode: string, row: Record<string, unknown>): HighscoreEntry | null {
  if (!supported(row.version) || (row.mode !== undefined && row.mode !== mode)) return null;
  if (row.id !== undefined && (typeof row.id !== 'string' || !row.id.trim())) return null;
  if (
    row.timestamp !== undefined &&
    (typeof row.timestamp !== 'number' || !Number.isFinite(row.timestamp) || row.timestamp < 0)
  )
    return null;
  if (row.seed !== undefined && typeof row.seed !== 'string') return null;
  if (row.meta !== undefined && !isObject(row.meta)) return null;
  for (const value of [row.score, row.lines, row.level, row.durationMs]) {
    if (typeof value === 'string' && !value.trim()) return null;
  }
  const entry = migrateEntry({ ...row, mode, timestamp: row.timestamp ?? 0 });
  if (entry && typeof row.timestamp === 'number') entry.timestamp = row.timestamp;
  return entry;
}
