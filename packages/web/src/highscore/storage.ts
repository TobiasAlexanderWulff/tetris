import type { HighscoreEntry } from './types';

/**
 * Abstraction for reading and writing highscores per mode.
 *
 * Only display reads fall back to empty arrays. All other operations throw
 * on failure so callers can distinguish errors from an empty leaderboard.
 */
export interface HighscoreStorage {
  /** Read entries for a single mode. Never throws; returns [] on error/missing. */
  read(mode: string): HighscoreEntry[];
  /** Load an entire mode for an update, throwing on corrupt JSON or denied access. */
  readStrict(mode: string): HighscoreEntry[];
  /** Persist entries for a single mode (implementation may cap by limit). */
  write(mode: string, entries: HighscoreEntry[]): void;
  /** Read all modes under the storage namespace. */
  readAll(): Record<string, HighscoreEntry[]>;
  /** Write all modes provided; modes not present are left untouched unless cleared explicitly. */
  writeAll(data: Record<string, HighscoreEntry[]>): void;
  /** Clear one mode or all namespaced modes when `mode` is omitted. */
  clear(mode?: string): void;
  /** Current maximum entries per mode. */
  getLimit(): number;
  /** Update the maximum entries per mode (applies to subsequent writes). */
  setLimit(n: number): void;
}

/** Default localStorage prefix. */
export const DEFAULT_PREFIX = 'tetris.v1.highscores';

export { createLocalStorageStorage } from './storage.local';

