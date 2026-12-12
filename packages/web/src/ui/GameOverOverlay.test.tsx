/* @vitest-environment jsdom */
import { afterEach, describe, it, expect, vi } from 'vitest';
import React from 'react';
import { cleanup, render, screen, fireEvent, within } from '@testing-library/react';
import { GameOverOverlay } from './GameOverOverlay';

describe('GameOverOverlay', () => {
  afterEach(cleanup);
  it('renders stats and handles restart', () => {
    const onRestart = vi.fn();
    render(
      <GameOverOverlay visible={true} score={123} level={4} lines={10} onRestart={onRestart} />,
    );
    expect(screen.getByLabelText('game-over')).toBeTruthy();
    expect(screen.getByText('Score')).toBeTruthy();
    expect(screen.getByText('123')).toBeTruthy();
    const btn = screen.getByLabelText('restart');
    fireEvent.click(btn);
    expect(onRestart).toHaveBeenCalled();
  });

  it('shows new highscore banner and table when provided', () => {
    render(
      <GameOverOverlay
        visible={true}
        score={123}
        level={4}
        lines={10}
        personalBest
        entryId="x"
        rank={1}
        top={[
          {
            id: 'x',
            score: 123,
            lines: 10,
            level: 1,
            durationMs: 1000,
            timestamp: Date.now(),
            mode: 'marathon',
            version: 1,
          },
        ]}
        onRestart={() => {}}
      />,
    );
    expect(screen.getByLabelText('new-highscore')).toBeTruthy();
    expect(screen.getByText('Rank #1')).toBeTruthy();
    expect(
      screen.getByLabelText('highscore-table').querySelector('[aria-current=true]')?.textContent,
    ).toContain('123');
    expect(screen.getByRole('table', { name: 'highscore-table' })).toBeTruthy();
  });

  it('reports a placement without a record or a false highlight for a run outside the visible table', () => {
    render(
      <GameOverOverlay
        visible
        score={70}
        lines={1}
        level={1}
        rank={11}
        entryId="10"
        top={Array.from({ length: 11 }, (_, i) => ({
          id: String(i),
          score: 70,
          lines: 1,
          level: 1,
          durationMs: 1000,
          timestamp: 1000,
          mode: 'marathon',
          version: 1,
        }))}
        onRestart={vi.fn()}
      />,
    );
    expect(screen.getByText('Rank #11')).toBeTruthy();
    expect(screen.queryByLabelText('new-highscore')).toBeNull();
    expect(
      screen.getByLabelText('highscore-table').querySelector('[aria-current=true]'),
    ).toBeNull();
  });

  it('constrains height and makes content scrollable', () => {
    const { container } = render(
      <GameOverOverlay
        visible={true}
        score={123}
        level={4}
        lines={10}
        top={new Array(20).fill(0).map((_, i) => ({
          id: String(i),
          score: 1000 - i,
          lines: i,
          level: 1,
          durationMs: 1000 * (i + 1),
          timestamp: Date.now(),
          mode: 'marathon',
          version: 1,
        }))}
        onRestart={() => {}}
      />,
    );
    const content = within(container).getByLabelText('game-over-content') as HTMLElement;
    expect(content).toBeTruthy();
    expect(content.style.overflowY === 'auto' || content.style.overflowY === 'scroll').toBe(true);
    const panel = within(container).getByLabelText('game-over').firstElementChild as HTMLElement;
    expect(['0', '0px']).toContain(panel.style.minWidth);
    expect(panel.style.boxSizing).toBe('border-box');
  });
});
