import type { Settings } from './settings';

/** The earlier client rewrites its settings on load, dropping these two newer fields. */
export const returnKey = 'tetris:settings:scene-and-motifs:v1';

/** Supply only missing fields to the regular validator. Never replace a current choice. */
export function withReturnPreferences(profile: Record<string, unknown>): Record<string, unknown> {
  if ('background' in profile && 'pieceMotifs' in profile) return profile;
  try {
    const raw = localStorage.getItem(returnKey);
    if (!raw) return profile;
    const saved: unknown = JSON.parse(raw);
    if (!saved || typeof saved !== 'object') return profile;
    return {
      background: 'background' in saved ? saved.background : undefined,
      pieceMotifs: 'pieceMotifs' in saved ? saved.pieceMotifs : undefined,
      ...profile,
    };
  } catch {
    return profile;
  }
}

/** Mirror only v2 choices after a successful save or when opening an existing M5 profile. */
export function rememberPreferences({ background, pieceMotifs }: Settings): void {
  try {
    const next = JSON.stringify({ background, pieceMotifs });
    if (localStorage.getItem(returnKey) !== next) localStorage.setItem(returnKey, next);
  } catch {
    // A failed compatibility copy must not invalidate the main profile.
  }
}
