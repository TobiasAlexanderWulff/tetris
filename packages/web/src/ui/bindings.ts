import type { InputAction, KeyBinding } from '../input/types';

/** Actions shown in both settings and keyboard help. */
export const ACTIONS: InputAction[] = [
  'Left',
  'Right',
  'RotateCW',
  'RotateCCW',
  'Rotate180',
  'SoftDrop',
  'HardDrop',
  'Hold',
];

/** Shared player-facing keyboard labels. */
export const ACTION_LABEL: Record<InputAction, string> = {
  Left: 'Move Left',
  Right: 'Move Right',
  RotateCW: 'Rotate CW',
  RotateCCW: 'Rotate CCW',
  Rotate180: 'Rotate 180°',
  SoftDrop: 'Soft Drop',
  HardDrop: 'Hard Drop',
  Hold: 'Hold',
  Pause: 'Pause', // Not shown, but required by type
};

/** Show all active codes, including a possible second binding for clockwise rotation. */
export function keysFor(bindings: readonly KeyBinding[], action: InputAction): string {
  return (
    bindings
      .filter((binding) => binding.action === action)
      .map((binding) => binding.code)
      .join(' / ') || 'Unbound'
  );
}
