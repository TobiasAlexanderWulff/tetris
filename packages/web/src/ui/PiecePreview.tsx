import { TETROMINO_SHAPES, type TetrominoId } from '@tetris/core';
import { pieceColor, type Palette } from '../renderer/colors';

/** A small bevel echoes the canvas blocks without increasing the SVG bounds. */
export function PreviewCell({ x, y, color }: { x: number; y: number; color: string }): JSX.Element {
  return (
    <g transform={`translate(${x * 20} ${y * 20})`}>
      <rect x=".65" y=".65" width="18.7" height="18.7" rx="1.7" fill={color} />
      <path d="M2 3h16" stroke="#fff" strokeOpacity=".36" strokeWidth="2" />
      <path d="M2 17h16" stroke="#090724" strokeOpacity=".22" strokeWidth="2" />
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
        <PreviewCell key={index} x={cell.x + x} y={cell.y + y} color={pieceColor(id, palette)} />
      ))}
    </svg>
  );
}
