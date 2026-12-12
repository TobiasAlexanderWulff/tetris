/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearHighscores,
  exportHighscores,
  getHighscores,
  importHighscores,
  initHighscores,
  maybeSubmit,
} from './index';

const old = { score: 100, lines: 1, level: 0, durationMs: 2000 };
const entry = { ...old, id: 'one', timestamp: 34, version: 1 };
const marathon = 'hs.test.marathon';
const sprint = 'hs.test.sprint';

/** Capture both original strings, including legacy fields and ordering. */
function snapshot() {
  return [localStorage.getItem(marathon), localStorage.getItem(sprint)];
}

describe('Highscore integrity', () => {
  beforeEach(() => {
    localStorage.clear();
    initHighscores({ prefix: 'hs.test', limit: 2 });
    maybeSubmit({ ...old, mode: 'marathon', score: 999 });
    maybeSubmit({ ...old, mode: 'sprint', score: 800 });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    '{',
    '{}',
    '{"modes":[]}',
    '{"modes":{}}',
    '{"modes":{"marathon":null}}',
    '{"modes":{"marathon":[{}]}}',
    '{"modes":{" marathon":[]}}',
  ])('rejects invalid input %s without replacing any data', (json) => {
    const before = snapshot();
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    expect(importHighscores(json, 'replace').ok).toBe(false);
    expect(snapshot()).toEqual(before);
    expect(writes).not.toHaveBeenCalled();
  });

  it.each([
    { score: -3 },
    { score: '' },
    { level: null },
    { lines: 'invalid' },
    { durationMs: false },
    { id: '' },
    { timestamp: -1 },
    { mode: 'marathon' },
  ])('identifies a bad row in a later mode before the first write (%j)', (invalid) => {
    const before = snapshot();
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const json = JSON.stringify({
      modes: { marathon: [old], sprint: [old, { ...entry, ...invalid }] },
    });
    for (const strategy of ['merge', 'replace'] as const) {
      const result = importHighscores(json, strategy);
      expect(result.ok).toBe(false);
      expect(result.errors.join(' ')).toMatch(/sprint.*2/);
    }
    expect(snapshot()).toEqual(before);
    expect(writes).not.toHaveBeenCalled();
  });

  it('migrates valid legacy values into their own mode and leaves other lists untouched', () => {
    const before = localStorage.getItem(marathon);
    const json = JSON.stringify({ modes: { sprint: [{ ...old, score: '200' }] } });
    expect(importHighscores(json, 'replace').ok).toBe(true);
    expect(getHighscores('sprint')).toEqual([
      expect.objectContaining({ score: 200, mode: 'sprint', version: 1 }),
    ]);
    expect(localStorage.getItem(marathon)).toBe(before);
  });

  it('deduplicates IDs before capping and keeps the best result when merging', () => {
    const json = JSON.stringify({
      modes: { marathon: [entry, { ...entry, score: 10 }, { ...entry, id: 'two', score: 55 }] },
    });
    expect(importHighscores(json, 'replace').ok).toBe(true);
    expect(getHighscores('marathon').map((e) => e.score)).toEqual([100, 55]);
    const conflict = JSON.stringify({
      modes: {
        marathon: [
          { ...entry, score: 5 },
          { ...entry, id: 'three', score: 60 },
        ],
      },
    });
    expect(importHighscores(conflict).ok).toBe(true);
    expect(getHighscores('marathon').map((e) => e.score)).toEqual([100, 60]);
  });

  it('does not award a rank on quota failure', () => {
    const before = snapshot();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Full', 'QuotaExceededError');
    });
    const result = maybeSubmit({ ...old, mode: 'marathon', score: 1000 });
    expect(result.added).toBe(false);
    expect(result.rank).toBeUndefined();
    expect(result.error).toContain('marathon');
    expect(snapshot()).toEqual(before);
  });

  it('restores previous keys when the second write fails and identifies the mode', () => {
    const before = snapshot();
    const write = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation((key, value) => {
      if (key === sprint) throw new DOMException('Full', 'QuotaExceededError');
      write.call(localStorage, key, value);
    });
    const result = importHighscores(
      JSON.stringify({ modes: { marathon: [old], sprint: [old] } }),
      'replace',
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toContain('sprint');
    expect(result.imported).toBe(0);
    expect(snapshot()).toEqual(before);
  });

  it('reports both modes if the browser blocks save and recovery', () => {
    const before = snapshot();
    const write = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem')
      .mockImplementationOnce((key, value) => write.call(localStorage, key, value))
      .mockImplementation(() => {
        throw new Error('denied');
      });
    const result = importHighscores(
      JSON.stringify({ modes: { marathon: [old], sprint: [old] } }),
      'replace',
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join(' ')).toMatch(/sprint.*restore marathon/);
    expect(getHighscores('marathon')[0]?.score).toBe(100);
    expect(localStorage.getItem(sprint)).toBe(before[1]);
  });

  it('never overwrites a leaderboard when read access is denied', () => {
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(maybeSubmit({ ...old, mode: 'marathon' }).error).toMatch(/marathon/);
    expect(importHighscores(JSON.stringify({ modes: { marathon: [old] } })).ok).toBe(false);
    expect(() => exportHighscores()).toThrow();
    expect(writes).not.toHaveBeenCalled();
  });

  it('keeps damaged stored data intact on submission, export and merge', () => {
    localStorage.setItem(marathon, '{broken');
    expect(getHighscores('marathon')).toEqual([]);
    expect(maybeSubmit({ ...old, mode: 'marathon' }).added).toBe(false);
    expect(importHighscores(JSON.stringify({ modes: { marathon: [old] } })).ok).toBe(false);
    expect(() => exportHighscores()).toThrow(/marathon/);
    expect(localStorage.getItem(marathon)).toBe('{broken');
  });

  it('reports a failed deletion and keeps unrelated keys', () => {
    localStorage.setItem('tetris:settings:v1', '{}');
    const before = snapshot();
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(clearHighscores('marathon')).toMatchObject({ ok: false });
    expect(snapshot()).toEqual(before);
    expect(localStorage.getItem('tetris:settings:v1')).toBe('{}');
  });
});
