import { PreviewCell } from '../PiecePreview';
import { getPalette } from '../../renderer/colors';
import type { Settings } from '../../state/settings';

/** Fixed miniatures teach three moves without revealing a paused board or timing the reader. */
export function Lesson({ id, theme }: { id: number; theme: Settings['theme'] }) {
  const palette = getPalette(theme);
  const rows = [
    ['...IIII...', '..........', '..........', '....vv....', 'JJJ....ZZZ'],
    ['....T.....', '...TTT....', '....g.....', '...ggg...O', 'LL..SS..OO'],
    ['..........', '.SS.......', 'SS..<>.OO.', '.......OO.', '..........'],
  ][id]!;
  const map = 'IOTSZJL';
  return (
    <svg className="lesson" viewBox="0 0 202 102" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="1" y="1" width="200" height="100" fill="#0c0921" stroke="#685087" strokeWidth="2" />
      {id === 2 ? (
        <>
          <path d="M1 21h80v60H1z" fill="#312855" />
          <path d="M118 21h82v60h-82z" fill="#312855" />
        </>
      ) : (
        <path
          stroke="#30234a"
          strokeWidth="2"
          d="M21 1v100M41 1v100M61 1v100M81 1v100M101 1v100M121 1v100M141 1v100M161 1v100M181 1v100M1 21h200M1 41h200M1 61h200M1 81h200"
        />
      )}
      {rows.map((row, y) =>
        [...row].map((k, x) => {
          if (k === 'g')
            return (
              <rect
                key={10 * y + x}
                x={x * 20 + 3}
                y={y * 20 + 3}
                width="16"
                height="16"
                fill="#5f4783"
                fillOpacity=".42"
                stroke="#e5c1fc"
                strokeWidth="2"
              />
            );
          if (!map.includes(k)) return null;
          return (
            <g
              key={10 * y + x}
              transform={
                id === 2 ? (k === 'S' ? 'translate(11 11)' : 'translate(1 -9)') : 'translate(1 1)'
              }
            >
              <PreviewCell
                contrast={palette.highContrast}
                x={x}
                y={y}
                color={palette.cells[map.indexOf(k) + 1]!}
              />
            </g>
          );
        }),
      )}
      {id === 0 && (
        <>
          <path d="M97 34h8v20h10v5h-5v5h-5v5h-8v-5h-5v-5h-5v-5h10z" fill="#ffdf91" />
          <path d="M62 88h78v6H62z" fill="#53e7ee" />
          <path d="M62 90h78v2H62z" fill="#cfffff" />
        </>
      )}
      {id === 2 && (
        <path
          d="M87 40h22l-5-5h7l9 8-9 8h-7l5-5H87zM115 60H93l5-5H91l-9 8 9 8h7l-5-5h22z"
          fill="#ffe1a3"
        />
      )}
    </svg>
  );
}
/** Provide a readable physical key label, including players' custom assignments. */
export function Keycap({ code }: { code: string }) {
  const names: Record<string, string> = {
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
    ShiftLeft: 'L Shift',
    ShiftRight: 'R Shift',
    Escape: 'Esc',
    ControlLeft: 'L Ctrl',
    ControlRight: 'R Ctrl',
  };
  const text = names[code] || code.replace(/^Key(?=[A-Z]$)|^Digit(?=[0-9]$)/, '');
  return (
    <kbd className={code.startsWith('Arrow') ? 'arrow' : ''} title={code} aria-label={code}>
      {text}
    </kbd>
  );
}

/** Preview the active palette with fixed swatches, even while the live board is hidden. */
export function Samples({ theme }: { theme: Settings['theme'] }) {
  const palette = getPalette(theme);
  return (
    <div className="samples" aria-hidden="true">
      <svg viewBox="0 0 202 20" shapeRendering="crispEdges">
        {Array.from({ length: 7 }, (_, i) => (
          <g key={i} transform={'translate(' + i * 30 + ' 0)'}>
            <PreviewCell
              x={0}
              y={0}
              color={palette.cells[i + 1]!}
              contrast={palette.highContrast}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}
