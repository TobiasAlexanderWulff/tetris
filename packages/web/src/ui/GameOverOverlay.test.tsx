/* @vitest-environment jsdom */
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { GameOverOverlay, type FinalResult } from './GameOverOverlay';
import { activeTime } from './menus/Summary';

const entry = { mode: 'marathon', score: 123, level: 4, lines: 10, durationMs: 60007 };
const top = Array.from({ length: 10 }, (_, i) => ({
  ...entry,
  id: String(i),
  timestamp: 1000,
  version: 1 as const,
}));

/** Render a frozen final frame with the same example scores for all navigation paths. */
function finish(overrides: Partial<FinalResult> = {}) {
  const onRestart = vi.fn(),
    onHome = vi.fn();
  const result: FinalResult = {
    entry,
    heights: [0, 1, 3, 7, 10, 20, 19, 4, 0, 2],
    top,
    added: true,
    practice: false,
    ...overrides,
  };
  render(
    <GameOverOverlay
      result={result}
      onRestart={onRestart}
      onHome={onHome}
      motion={false}
      contrast={false}
    />,
  );
  return { onRestart, onHome };
}

describe('GameOverOverlay', () => {
  afterEach(cleanup);
  it('shows active time and offers another game immediately', () => {
    const { onRestart } = finish();
    expect(screen.getByText('000123')).toBeTruthy();
    expect(screen.getByText('Time').nextElementSibling?.textContent).toBe('01:00');
    expect(document.activeElement).toBe(screen.getByText('Play Again'));
    fireEvent.click(document.activeElement!);
    expect(onRestart).toHaveBeenCalledOnce();
    expect(activeTime(6300900)).toEqual('105:00');
  });
  it('highlights only the saved entry by ID and returns focus to Highscores', () => {
    const { onRestart, onHome } = finish({ personalBest: true, entryId: '0', rank: 1 });
    expect(screen.getByLabelText('result-rank').textContent).toContain('Personal Best #1');
    fireEvent.click(screen.getByText('Highscores'));
    const table = screen.getByRole('table', { name: 'highscore-table' });
    expect(table.querySelectorAll('tr[aria-current]')).toHaveLength(1);
    expect(table.querySelector('tr[aria-current]')?.firstElementChild?.textContent).toBe('1');
    fireEvent.keyDown(document.activeElement!, { key: 'Escape' });
    expect(document.activeElement).toBe(screen.getByText('Highscores'));
    fireEvent.click(screen.getByText('Main Menu'));
    expect(onHome).toHaveBeenCalledOnce();
    expect(onRestart).not.toHaveBeenCalled();
  });
  it('displays the real placement beyond the top ten without a false record or highlight', () => {
    finish({ entryId: '10', rank: 11 });
    expect(screen.getByLabelText('result-rank').textContent).toBe('Rank #11');
    expect(screen.queryByLabelText('new-highscore')).toBeNull();
    fireEvent.click(screen.getByText('Highscores'));
    expect(screen.getByRole('table').querySelector('[aria-current=true]')).toBeNull();
    expect(screen.getByText('Your rank #11')).toBeTruthy();
  });
  it('keeps the unsaved score and warning when returning from the list', () => {
    finish({ added: false, error: 'storage denied' });
    fireEvent.click(screen.getByText('Highscores'));
    expect(screen.getByText('Score not saved.')).toBeTruthy();
    fireEvent.click(screen.getByText('Back'));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.getByText('000123')).toBeTruthy();
  });
});
