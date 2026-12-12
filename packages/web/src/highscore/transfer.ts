import { parseManifest, validateEntries } from './manifest';
import { cap, compareEntries } from './ranking';
import type { HighscoreStorage } from './storage';
import type { HighscoreEntry } from './types';

/** Only the listed modes are affected, even when replacing. */
export type ImportStrategy = 'merge' | 'replace';

/** Counts describe actual ranked lists after deduplication and trimming. */
export interface ModePreview {
  mode: string;
  current: number;
  incoming: number;
  merge: number;
  replace: number;
}

/** A failure never reports a successful import. */
export interface ImportResult {
  ok: boolean;
  errors: string[];
  imported: number;
}

/** A preview owns the exact data the user reviewed, including migrated IDs. */
export type ImportPreview =
  | { ok: false; errors: string[]; imported: 0 }
  | { ok: true; modes: ModePreview[]; apply: (strategy: ImportStrategy) => ImportResult };

/** Rank before deduplication so a conflicting ID never lowers a merged score. */
function ranked(entries: HighscoreEntry[], limit: number): HighscoreEntry[] {
  const seen = new Set<string>();
  const unique = entries.sort(compareEntries).filter(({ id }) => {
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  return cap(unique, limit);
}

/** Build both possible outcomes without writing. Abort if a reviewed list later changes. */
export function prepareImport(storage: HighscoreStorage, json: string): ImportPreview {
  try {
    const lists = parseManifest(json);
    const limit = storage.getLimit();
    const plans = Object.entries(lists).map(([mode, incoming]) => {
      const raw = storage.readStrict(mode);
      const current = validateEntries(mode, raw);
      const merge = ranked([...current, ...incoming], limit);
      const replace = ranked(incoming, limit);
      return {
        mode,
        before: JSON.stringify(raw),
        merge,
        replace,
        counts: {
          mode,
          current: current.length,
          incoming: incoming.length,
          merge: merge.length,
          replace: replace.length,
        },
      };
    });
    return {
      ok: true,
      modes: plans.map((plan) => plan.counts),
      /** Recheck every affected mode before the first write. */
      apply(strategy) {
        try {
          const updates = new Map<string, HighscoreEntry[]>();
          let imported = 0;
          for (const plan of plans) {
            if (JSON.stringify(storage.readStrict(plan.mode)) !== plan.before) {
              throw new Error(`Highscores for ${plan.mode} changed. Preview the import again.`);
            }
            if (strategy === 'merge' && !plan.counts.incoming) continue;
            const result = plan[strategy];
            updates.set(plan.mode, result);
            imported += result.filter((entry) => plan.replace.includes(entry)).length;
          }
          storage.writeAll(Object.fromEntries(updates));
          return { ok: true, errors: [], imported };
        } catch (error) {
          return failure(error);
        }
      },
    };
  } catch (error) {
    return failure(error);
  }
}

/** Preserve actionable mode and entry information for the settings panel. */
function failure(error: unknown): Extract<ImportPreview, { ok: false }> {
  return {
    ok: false,
    errors: [error instanceof Error ? error.message : 'Import failed.'],
    imported: 0,
  };
}
