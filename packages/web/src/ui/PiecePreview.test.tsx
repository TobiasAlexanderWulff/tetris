/* @vitest-environment jsdom */
import { TETROMINO_SHAPES, type TetrominoId } from '@tetris/core';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { getPalette, pieceColor } from '../renderer/colors';
import { PiecePreview } from './PiecePreview';

describe('Preview geometry', () => {
  afterEach(cleanup);

  it.each(Object.keys(TETROMINO_SHAPES) as TetrominoId[])(
    'centers %s with four equal-size tiles',
    (id) => {
      const palette = getPalette('color-blind');
      const { container } = render(<PiecePreview id={id} palette={palette} />);
      const tiles = Array.from(container.querySelectorAll('rect'));
      expect(tiles).toHaveLength(4);
      const centers = tiles.map((tile) => {
        expect(tile.getAttribute('fill')).toBe(pieceColor(id, palette));
        const position = tile.parentElement!.getAttribute('transform')!.match(/[\d.]+/g)!;
        return position.map((value) => Number(value) + 10);
      });
      const xs = centers.map((point) => point[0]!);
      const ys = centers.map((point) => point[1]!);
      expect(Math.max(...xs) + Math.min(...xs)).toBe(80);
      expect(Math.max(...ys) + Math.min(...ys)).toBe(40);
      expect(new Set(centers.map((pair) => pair.join(','))).size).toBe(4);
    },
  );
});
