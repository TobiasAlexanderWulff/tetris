/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, loadSettings, saveSettings } from './settings';
import { returnKey } from './returnPreferences';

const key = 'tetris:settings:v1';

/** Simulate the old client's allowlist and an edit made while using that build. */
function openPreviousBuild() {
  const older = JSON.parse(localStorage.getItem(key)!);
  delete older.background;
  delete older.pieceMotifs;
  older.das = 270;
  localStorage.setItem(key, JSON.stringify(older));
}

describe('settings across a rollback', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('protects an existing profile on first load and keeps later changes from either client', () => {
    const initial = { ...defaultSettings(), background: 'cabin', pieceMotifs: false };
    localStorage.setItem(key, JSON.stringify(initial));
    expect(loadSettings()).toEqual(initial);
    openPreviousBuild();
    expect(loadSettings()).toEqual({ ...initial, das: 270 });

    const next = { ...loadSettings(), background: 'minimal' as const, pieceMotifs: true };
    expect(saveSettings(next)).toBe(true);
    openPreviousBuild();
    expect(loadSettings()).toEqual(next);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual(next);
  });

  it('gives each explicit field priority and ignores unrelated fields in the copy', () => {
    localStorage.setItem(
      returnKey,
      JSON.stringify({ background: 'cabin', pieceMotifs: false, das: 99 }),
    );
    localStorage.setItem(key, JSON.stringify({ background: 'roof', das: 231 }));
    expect(loadSettings()).toMatchObject({ background: 'roof', pieceMotifs: false, das: 231 });
    localStorage.setItem(key, JSON.stringify({ pieceMotifs: true }));
    expect(loadSettings()).toMatchObject({ background: 'roof', pieceMotifs: true });
  });

  it.each(['{', 'null', '{"background":"missing","pieceMotifs":1}'])(
    'validates the recovery data independently (%s)',
    (bad) => {
      localStorage.setItem(returnKey, bad);
      localStorage.setItem(key, JSON.stringify({ das: 311 }));
      expect(loadSettings()).toEqual({ ...defaultSettings(), das: 311 });
    },
  );

  it('never restores a deleted profile from a leftover copy', () => {
    localStorage.setItem(returnKey, JSON.stringify({ background: 'cabin', pieceMotifs: false }));
    expect(loadSettings()).toEqual(defaultSettings());
  });

  it('keeps the main profile usable when only the extra write fails', () => {
    const write = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      name,
      value,
    ) {
      if (name === returnKey) throw new DOMException('Full', 'QuotaExceededError');
      write.call(this, name, value);
    });
    const main = { ...defaultSettings(), background: 'cabin' as const, pieceMotifs: false };
    expect(saveSettings(main)).toBe(true);
    expect(loadSettings()).toEqual(main);
  });
});
