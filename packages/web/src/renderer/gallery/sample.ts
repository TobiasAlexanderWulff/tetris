import { encodeId, TETROMINO_SHAPES, type TetrominoId, type Snapshot } from '@tetris/core';
import { pieceColor, getPalette } from '../colors';
import { CanvasRenderer } from '../CanvasRenderer';
import { TileAtlas } from '../tiles';
import { createInk } from '../roof/ink';
import type { Settings } from '../../state/settings';

/** A fixed shallow stack, with the O landing immediately above the T. No session or engine. */
export function sampleBoard(): Snapshot {
  const board = new Uint8Array(200);
  const stack = ['....T.....', '...TTT...L', 'IIII...LLL'];
  for (const [y, row] of stack.entries()) {
    for (const [x, id] of [...row].entries()) {
      if (id !== '.') board[(y + 17) * 10 + x] = encodeId(id as TetrominoId);
    }
  }
  return {
    board,
    width: 10,
    heightVisible: 20,
    bufferRows: 0,
    active: { id: 'O', rotation: 0, position: { x: 4, y: 2 } },
    ghost: TETROMINO_SHAPES.O[0].map(({ x, y }) => ({ x: x + 4, y: y + 15 })),
    hold: 'Z',
    canHold: true,
    next: ['S', 'J', 'I', 'T', 'L'],
    timers: { lockMsLeft: null },
    score: 122,
    level: 0,
    linesClearedTotal: 0,
  };
}

/** Draw the comparison board and rails once per palette and font load. */
export function specimen(theme: Settings['theme']) {
  const palette = getPalette(theme);
  const snapshot = sampleBoard();
  const grid = document.createElement('canvas');
  grid.width = 160;
  grid.height = 320;
  const renderer = new CanvasRenderer(grid, palette);
  renderer.resize(160, 320, 1);
  renderer.draw(snapshot);
  const target = document.createElement('canvas');
  target.width = 640;
  target.height = 360;
  const g = target.getContext('2d')!;
  const { r, lit } = createInk(g);
  const tiles = new TileAtlas();
  /** Draw a square frame of constant pixel weight. */
  function edge(x: number, y: number, w: number, h: number, c: string, n: number) {
    r(x, y, w, n, c);
    r(x, y + h - n, w, n, c);
    r(x, y, n, h, c);
    r(x + w - n, y, n, h, c);
  }
  lit(320, 180, 158, 246, '#7954d9', 0.1);
  r(235, 15, 170, 330, '#100821');
  edge(236, 16, 168, 328, '#704999', 3);
  edge(237, 17, 166, 326, '#d99cff', 2);
  for (const x of [234, 398])
    for (const y of [14, 338]) {
      r(x, y, 8, 8, '#9154ba');
      r(x + 1, y + 1, 6, 6, '#ebb5ff');
      r(x + 3, y + 3, 2, 2, '#fff6f1');
    }
  g.drawImage(grid, 240, 20);
  /** Echo the in-game pixel type without copying any current game values. */
  function word(text: string, x: number, y: number, size: number, ink = '#ecaaff') {
    g.font = size + 'px Fensterlicht,monospace';
    g.fillStyle = ink;
    g.shadowColor = '#08041e';
    g.shadowOffsetY = 1;
    g.fillText(text, x, y);
    g.shadowOffsetY = 0;
  }
  word('SCORE', 139, 53, 14);
  word('000122', 139, 76, 17, '#ffeccd');
  word('LEVEL', 139, 104, 10);
  word('LINES', 184, 104, 10);
  word('00', 140, 122, 13, '#fff2dc');
  word('00', 186, 122, 13, '#fff2dc');
  word('HOLD', 139, 158, 14);
  word('NEXT', 428, 53, 14);
  for (const [x, y, a, b] of [
    [139, 166, 75, 46],
    [427, 62, 75, 46],
  ] as const) {
    for (const i of [0, 1])
      for (const j of [0, 1]) {
        r(x + i * (a - 8), y + j * (b - 2), 8, 2, '#dca2f4');
        r(x + i * (a - 2), y + j * (b - 8), 2, 8, '#dca2f4');
      }
  }
  /** Centre the spawn shapes at the same sample scale. */
  function miniature(id: TetrominoId, x: number, y: number) {
    const shape = TETROMINO_SHAPES[id][0];
    const top = Math.min(...shape.map((cell) => cell.y));
    const left = Math.min(...shape.map((cell) => cell.x));
    const { canvas, pad } = tiles.get(pieceColor(id, palette), 12, 'locked');
    for (const cell of shape)
      g.drawImage(canvas, x + (cell.x - left) * 12 - pad, y + (cell.y - top) * 12 - pad);
  }
  if (snapshot.hold) miniature(snapshot.hold, 159, 177);
  snapshot.next.forEach((id, i) =>
    miniature(id, id === 'I' ? 440 : 447, 73 + i * 43 + (id === 'I' ? 5 : 0)),
  );
  return target;
}
