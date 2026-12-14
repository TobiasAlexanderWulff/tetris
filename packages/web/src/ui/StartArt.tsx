import type { Palette } from '../renderer/colors';
import { PreviewCell } from './PiecePreview';

/** Hand-lettered, stepped title kept independent from the font installed on the device. */
export function StartTitle(): JSX.Element {
  return (
    <h1 className="start-title" aria-label="Tetris">
      <svg viewBox="0 0 41 8" aria-hidden="true" fill="currentColor">
        <path d="M0 0h6v2H4v5H2V2H0zM7 0h6v1.6H9v1.1h3.5v1.6H9v1.1h4V7H7zM14 0h6v2h-2v5h-2V2h-2z" />
        <path fillRule="evenodd" d="M21 0h5v1h1v3h-1v1h1v2h-2V5h-2v2h-2zm2 1.65v1.7h2v-1.7z" />
        <path d="M28 0h5v1.6h-1.5v3.8H33V7h-5V5.4h1.5V1.6H28zM35 0h6v1.6h-5v1.1h4v.9h1v2.5h-1V7h-6V5.4h5V4.3h-4v-.9h-1V.9h1z" />
      </svg>
    </h1>
  );
}

/** Decorative skyline on the idle board only. No cells from this layer enter the engine. */
export function StartArt({ palette }: { palette: Palette }): JSX.Element {
  const rows = ['0000000001', '6000000701', '6660007701', '2200305701', '2233355666'];
  return (
    <svg aria-hidden="true" className="start-art" viewBox="0 0 200 100">
      <rect width="200" height="100" fill={palette.bg} />
      {rows.map((row, y) =>
        Array.from(row, (value, x) =>
          value === '0' ? (
            <rect
              key={y * 10 + x}
              width="20"
              height="20"
              x={x * 20 + 0.25}
              y={y * 20 + 0.25}
              fill="none"
              stroke={palette.grid}
              strokeWidth=".5"
            />
          ) : (
            <PreviewCell
              contrast={palette.highContrast}
              key={y * 10 + x}
              x={x}
              y={y}
              color={palette.cells[Number(value)]!}
            />
          ),
        ),
      )}
    </svg>
  );
}
