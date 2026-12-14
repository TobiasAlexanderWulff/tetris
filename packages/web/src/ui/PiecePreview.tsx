import { TETROMINO_SHAPES, type TetrominoId } from '@tetris/core';
import { facets } from '../renderer/tiles';
import { pieceColor, type Palette } from '../renderer/colors';

/** Render the board facets inside a crisp 20-unit preview cell. */
export function PreviewCell({
  x,
  y,
  color,
  contrast,
}: {
  x: number;
  y: number;
  color: string;
  contrast?: boolean;
}): JSX.Element {
  return (
    <g transform={`translate(${x * 20} ${y * 20})`}>
      <rect x=".5" y=".5" width="19" height="19" fill={color} />
      {!contrast &&
        facets(color).map(([fill, d]) => <path key={d} transform="scale(.5)" fill={fill} d={d} />)}
    </g>
  );
}

/** Center all seven shapes in a common four-by-two frame with a uniform cell size. */
export function PiecePreview({
  id,
  palette,
  dim = false,
}: {
  id: TetrominoId;
  palette: Palette;
  dim?: boolean;
}): JSX.Element {
  const cells = TETROMINO_SHAPES[id][0];
  const xs = cells.map((cell) => cell.x);
  const ys = cells.map((cell) => cell.y);
  const x = (3 - Math.min(...xs) - Math.max(...xs)) / 2;
  const y = (1 - Math.min(...ys) - Math.max(...ys)) / 2;
  return (
    <svg
      viewBox="0 0 80 40"
      width="80"
      height="40"
      aria-label="piece-preview"
      opacity={dim ? 0.6 : 1}
    >
      <title>{id}</title>
      {cells.map((cell, index) => (
        <PreviewCell
          key={index}
          x={cell.x + x}
          y={cell.y + y}
          contrast={palette.highContrast}
          color={pieceColor(id, palette)}
        />
      ))}
    </svg>
  );
}
