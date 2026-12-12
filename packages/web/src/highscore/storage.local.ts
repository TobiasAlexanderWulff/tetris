import { cap } from './ranking';
import { DEFAULT_PREFIX, type HighscoreStorage } from './storage';

/**
 * Store one JSON array per mode. Display reads tolerate corrupt storage, while
 * mutations and backups must distinguish missing keys from unreadable ones.
 */
export function createLocalStorageStorage(opts?: {
  prefix?: string;
  limit?: number;
}): HighscoreStorage {
  const prefix = (opts?.prefix?.trim() || DEFAULT_PREFIX) + '.';
  let limit = 50;
  if (opts?.limit !== undefined) setLimit(opts.limit);

  /** List only keys owned by this leaderboard, before any removals. */
  function modes(): string[] {
    const found: string[] = [];
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key?.startsWith(prefix)) found.push(key.slice(prefix.length));
      }
    } catch {
      throw new Error('Cannot access highscore storage. Check browser permissions.');
    }
    return found;
  }

  /** Only a missing key represents an empty leaderboard. */
  function readStrict(mode: string) {
    try {
      const raw = window.localStorage.getItem(prefix + mode);
      if (raw === null) return [];
      const value: unknown = JSON.parse(raw);
      if (Array.isArray(value)) return value;
    } catch {
      // Invalid JSON and an inaccessible key must both prevent overwrites.
    }
    throw new Error(`Cannot read saved highscores for ${mode}.`);
  }

  /** Apply a batch, attempting to restore exact originals on a later failure. */
  function apply(changes: [string, string | null][]): void {
    const previous: [string, string | null][] = [];
    for (const [mode, value] of changes) {
      const key = prefix + mode;
      try {
        const before = window.localStorage.getItem(key);
        if (before === value) continue;
        store(key, value);
        previous.push([mode, before]);
      } catch {
        const failed: string[] = [];
        for (const [changed, original] of previous.reverse()) {
          try {
            store(prefix + changed, original);
          } catch {
            failed.push(changed);
          }
        }
        const warning = failed.length ? ` Could not restore ${failed.join(', ')}.` : '';
        throw new Error(
          `Cannot ${value === null ? 'clear' : 'save'} highscores for ${mode}. Check storage space and permissions.${warning}`,
        );
      }
    }
  }

  return {
    /** Use an empty fallback only for display. */
    read(mode) {
      try {
        return readStrict(mode);
      } catch {
        return [];
      }
    },
    readStrict,
    /** Require a complete set for export. */
    readAll() {
      return Object.fromEntries(modes().map((mode) => [mode, readStrict(mode)]));
    },
    /** Persist a single ranked table. */
    write(mode, entries) {
      apply([[mode, JSON.stringify(cap(entries, limit))]]);
    },
    /** Serialize every table before changing the first key. */
    writeAll(data) {
      apply(
        Object.entries(data).map(([mode, entries]) => [mode, JSON.stringify(cap(entries, limit))]),
      );
    },
    /** Preserve unrelated localStorage keys. */
    clear(mode) {
      apply((mode === undefined ? modes() : [mode]).map((name) => [name, null]));
    },
    /** Get the number of entries retained per mode. */
    getLimit: () => limit,
    setLimit,
  };

  /** Accept only usable leaderboard sizes. */
  function setLimit(n: number) {
    if (Number.isFinite(n) && n >= 1) limit = Math.floor(n);
  }
}

/** Restore an absent key by removing it, or store its exact serialized value. */
function store(key: string, value: string | null): void {
  if (value === null) window.localStorage.removeItem(key);
  else window.localStorage.setItem(key, value);
}
