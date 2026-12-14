/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { getHighscores, initHighscores, maybeSubmit } from '../highscore';
import { SettingsProvider } from '../state/settings';
import { SettingsModal } from './SettingsModal';

const key = 'hs.settings.marathon';
const old = { score: 100, lines: 1, level: 1, durationMs: 2000, mode: 'marathon' };
const backup = JSON.stringify({ modes: { marathon: [old] } });

/** Enter a manifest through the settings UI, without committing it. */
function preview(json = backup) {
  fireEvent.click(screen.getByLabelText('import-highscores'));
  fireEvent.change(screen.getByLabelText('Paste highscores JSON'), { target: { value: json } });
  fireEvent.click(screen.getByText('Preview'));
}

describe('Highscore settings', () => {
  beforeEach(() => {
    localStorage.clear();
    initHighscores({ prefix: 'hs.settings' });
    maybeSubmit({ ...old, score: 999 });
    render(
      <SettingsProvider>
        <SettingsModal onClose={() => {}} />
      </SettingsProvider>,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Scores' }));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('cancels the second import step without writing anything', () => {
    const before = localStorage.getItem(key);
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    preview();
    expect(screen.getByText('marathon')).toBeTruthy();
    expect(screen.getByText(/1 saved · 1 incoming/)).toBeTruthy();
    fireEvent.click(screen.getByText('Cancel'));
    expect(localStorage.getItem(key)).toBe(before);
    expect(writes).not.toHaveBeenCalled();
  });

  it('lets Escape cancel the final confirmation without closing settings', () => {
    const before = localStorage.getItem(key);
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    preview();
    fireEvent.click(screen.getByText('Replace…'));
    fireEvent.keyDown(screen.getByText('Confirm replacement'), { key: 'Escape', code: 'Escape' });
    expect(screen.queryByText('Confirm replacement')).toBeNull();
    expect(screen.getByLabelText('settings')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText('import-highscores'));
    expect(localStorage.getItem(key)).toBe(before);
    expect(writes).not.toHaveBeenCalled();
  });

  it('shows the mode and invalid entry in the dialog before any write', () => {
    const before = localStorage.getItem(key);
    preview(JSON.stringify({ modes: { marathon: [old, {}] } }));
    expect(screen.getByRole('alert').textContent).toMatch(/marathon.*2/);
    expect(screen.queryByText('Merge')).toBeNull();
    expect(localStorage.getItem(key)).toBe(before);
  });

  it('merges by default, preserving the best score', () => {
    preview();
    fireEvent.click(screen.getByText('Merge'));
    expect(document.activeElement).toBe(screen.getByLabelText('import-highscores'));
    expect(getHighscores('marathon').map((e) => e.score)).toEqual([999, 100]);
  });

  it('only replaces after explicit confirmation', () => {
    const before = localStorage.getItem(key);
    preview();
    fireEvent.click(screen.getByText('Replace…'));
    expect(localStorage.getItem(key)).toBe(before);
    fireEvent.click(screen.getByText('Confirm replacement'));
    expect(getHighscores('marathon').map((e) => e.score)).toEqual([100]);
  });

  it('warns about an empty replacement and does nothing on empty merge', () => {
    const before = localStorage.getItem(key);
    const empty = '{"modes":{"marathon":[]}}';
    preview(empty);
    expect(screen.getByText(/Replacing will clear/)).toBeTruthy();
    fireEvent.click(screen.getByText('Merge'));
    expect(localStorage.getItem(key)).toBe(before);
    preview(empty);
    fireEvent.click(screen.getByText('Replace…'));
    expect(screen.getByText(/Replacing will clear/)).toBeTruthy();
    fireEvent.click(screen.getByText('Confirm replacement'));
    expect(getHighscores('marathon')).toEqual([]);
  });

  it('rejects a stale replacement if another session updated the score after preview', () => {
    preview();
    fireEvent.click(screen.getByText('Replace…'));
    maybeSubmit({ ...old, score: 1234 });
    const updated = localStorage.getItem(key);
    fireEvent.click(screen.getByText('Confirm replacement'));
    expect(screen.getByRole('alert').textContent).toMatch(/marathon changed/);
    expect(localStorage.getItem(key)).toBe(updated);
  });

  it('names the failed mode instead of reporting a successful import', () => {
    const before = localStorage.getItem(key);
    preview();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('full');
    });
    fireEvent.click(screen.getByText('Merge'));
    expect(screen.getByRole('alert').textContent).toContain('marathon');
    expect(localStorage.getItem(key)).toBe(before);
  });

  it.each(['missing', 'denied'])(
    'offers the full JSON if clipboard access is %s',
    async (reason) => {
      const clipboard =
        reason === 'missing'
          ? undefined
          : { writeText: vi.fn().mockRejectedValue(new Error('denied')) };
      vi.stubGlobal('navigator', { clipboard });
      fireEvent.click(screen.getByLabelText('export-highscores'));
      const field = await screen.findByLabelText<HTMLTextAreaElement>('Highscores JSON');
      expect(field.readOnly).toBe(true);
      expect(JSON.parse(field.value).modes.marathon).toEqual(getHighscores('marathon'));
      expect(screen.queryByText(/copied to clipboard/)).toBeNull();
    },
  );

  it('waits for a successful clipboard write before announcing it', async () => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    vi.stubGlobal('navigator', { clipboard: { writeText: () => pending } });
    fireEvent.click(screen.getByLabelText('export-highscores'));
    expect(screen.queryByText(/copied to clipboard/)).toBeNull();
    await act(async () => {
      finish();
      await pending;
    });
    expect(screen.getByText(/copied to clipboard/)).toBeTruthy();
  });
});
