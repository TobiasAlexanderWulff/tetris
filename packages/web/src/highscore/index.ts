import {
  HIGHSCORE_VERSION,
  type HighscoreEntry,
  type HighscoreMode,
  type ImportManifest,
  type MaybeSubmitResult,
  type NewHighscoreEntry,
} from './types';
import { compareEntries, isValidNewEntry, sanitizeNewEntry, cap } from './ranking';
import { CURRENT_VERSION, migrateArray } from './migrations';
import { createLocalStorageStorage } from './storage.local';
import type { HighscoreStorage } from './storage';
import { validateEntries } from './manifest';
import {
  prepareImport,
  type ImportPreview,
  type ImportResult,
  type ImportStrategy,
} from './transfer';

let storage: HighscoreStorage | null = null;

/**
 * Initialize the highscore subsystem.
 *
 * Safe to call multiple times; the last call updates the internal storage
 * configuration (limit/prefix). If not called explicitly, a default
 * localStorage-backed storage is created on first use.
 */
export function initHighscores(opts?: {
  limit?: number;
  prefix?: string;
  knownModes?: HighscoreMode[];
}): void {
  storage = createLocalStorageStorage({ limit: opts?.limit, prefix: opts?.prefix });
}

/** Lazily initialize storage for callers outside the game host. */
function ensureInit(): HighscoreStorage {
  if (!storage) initHighscores();
  return storage!;
}

/**
 * Read highscores for a mode, migrated and sorted according to rules.
 */
export function getHighscores(mode: string): HighscoreEntry[] {
  const s = ensureInit();
  return migrateArray(s.read(mode));
}

/**
 * Submit a highscore candidate. If it deserves a place within the per-mode
 * limit, it is inserted and the rank is returned.
 */
export function maybeSubmit(entry: NewHighscoreEntry): MaybeSubmitResult {
  const s = ensureInit();
  if (!isValidNewEntry(entry)) return { added: false };
  const clean = sanitizeNewEntry(entry);
  const id = getRandomUUID();
  const full: HighscoreEntry = {
    ...clean,
    id,
    timestamp: Date.now(),
    version: HIGHSCORE_VERSION,
  };
  try {
    const existing = validateEntries(clean.mode, s.readStrict(clean.mode));
    const ranked = cap([...existing, full].sort(compareEntries), s.getLimit());
    const rank = ranked.indexOf(full) + 1;
    if (!rank) return { added: false };
    s.write(clean.mode, ranked);
    return {
      added: true,
      rank,
      entryId: full.id,
      personalBest: full.score > 0 && existing.every((row) => row.score < full.score),
    };
  } catch (error) {
    return {
      added: false,
      error: error instanceof Error ? error.message : 'Score could not be saved.',
    };
  }
}

/** Report whether all requested leaderboards were removed. */
export function clearHighscores(mode?: string): { ok: true } | { ok: false; error: string } {
  try {
    ensureInit().clear(mode);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Could not clear highscores.',
    };
  }
}

/** Export a complete manifest or throw if a stored list cannot be read safely. */
export function exportHighscores(): string {
  const all = ensureInit().readAll();
  const manifest: ImportManifest = {
    version: CURRENT_VERSION,
    generatedAt: Date.now(),
    modes: Object.fromEntries(
      Object.entries(all).map(([mode, rows]) => [
        mode,
        validateEntries(mode, rows).sort(compareEntries),
      ]),
    ),
  };
  return JSON.stringify(manifest);
}

/** Preview changes without writing, for interactive imports. */
export function previewHighscores(json: string): ImportPreview {
  return prepareImport(ensureInit(), json);
}

/** Validate and immediately apply a manifest, merging by default. */
export function importHighscores(json: string, strategy: ImportStrategy = 'merge'): ImportResult {
  const preview = previewHighscores(json);
  return preview.ok ? preview.apply(strategy) : preview;
}

/** Fallback identifier for browsers without crypto.randomUUID. */
function fallbackId(): string {
  const rnd = () =>
    Math.floor(Math.random() * 0xffffffff)
      .toString(16)
      .padStart(8, '0');
  return `hs-${Date.now().toString(16)}-${rnd()}-${rnd()}`;
}

/** Generate an ID once for a newly submitted run. */
function getRandomUUID(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return fallbackId();
}

// Re-exports to ease single-point imports for consumers
export * from './types';
export * from './ranking';
export * from './migrations';
