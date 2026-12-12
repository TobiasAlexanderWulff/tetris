import { encodeId, type TetrominoId } from '@tetris/core';

/** Resolve an unplaced shape through the same palette as a locked block. */
export function pieceColor(id: TetrominoId, palette: Palette): string {
  return colorForCellWithPalette(encodeId(id), palette);
}

/**
 * Palette of colors used by the renderer and UI.
 */
export type Palette = {
  bg: string;
  grid: string;
  ghost: string;
  text: string;
  panelBg: string;
  cells: Record<number, string>; // 1..7
};

const baseCells: Record<number, string> = {
  1: '#3fd9f5', // I
  2: '#ffda55', // O
  3: '#b282ff', // T
  4: '#52dc9f', // S
  5: '#ff6485', // Z
  6: '#598aff', // J
  7: '#ff9c52', // L
};

/**
 * Resolve a named palette.
 * Includes a color-blind-friendly variant based on the Okabe–Ito palette.
 */
export function getPalette(name: 'default' | 'dark' | 'high-contrast' | 'color-blind'): Palette {
  switch (name) {
    case 'color-blind':
      // Okabe–Ito inspired mapping for distinctiveness under CVD
      return {
        bg: '#0c0d1b',
        grid: '#212239',
        ghost: '#a3a3a3',
        text: '#e2e8f0',
        panelBg: 'rgba(15,15,18,0.6)',
        cells: {
          1: '#56B4E9', // I — sky blue
          2: '#F0E442', // O — yellow
          3: '#CC79A7', // T — reddish purple
          4: '#009E73', // S — bluish green
          5: '#D55E00', // Z — vermillion
          6: '#0072B2', // J — blue
          7: '#E69F00', // L — orange
        },
      };
    case 'high-contrast':
      return {
        bg: '#000000',
        grid: '#666666',
        ghost: '#FFFFFF',
        text: '#FFFFFF',
        panelBg: 'rgba(0,0,0,0.8)',
        cells: {
          1: '#00FFFF',
          2: '#FFFF00',
          3: '#FF00FF',
          4: '#00FF00',
          5: '#FF0000',
          6: '#537dff',
          7: '#FFA500',
        },
      };
    case 'default':
      return {
        bg: '#111328',
        grid: '#212239',
        ghost: '#94a3b8',
        text: '#e2e8f0',
        panelBg: 'rgba(15,15,18,0.6)',
        cells: { ...baseCells },
      };
    case 'dark':
    default:
      return {
        bg: '#0c0d1b',
        grid: '#212239',
        ghost: '#94a3b8',
        text: '#e2e8f0',
        panelBg: 'rgba(15,15,18,0.6)',
        cells: { ...baseCells },
      };
  }
}

/** Look up the display color for a locked cell. */
export function colorForCellWithPalette(v: number, p: Palette): string {
  return p.cells[v] ?? 'transparent';
}
