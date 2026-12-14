import { describe, expect, it, vi } from 'vitest';
import type { Placement } from '../game/Placement';
import { Arrangement } from './Arrangement';
import { audioEventHandler } from './events';
import { bar, beat, cadenceIndex, phraseIndex } from './timing';

const tee: Placement = { type: 'Placement', piece: 'T', accent: 'none', seriesRows: 0 };
const square: Placement = { ...tee, piece: 'O' };
const row: Placement = {
  ...tee,
  accent: 'clear',
  seriesRows: 1,
  clear: { type: 'LinesCleared', count: 1, rows: [21] },
};

describe('Marathon arrangement', () => {
  it('lets T and O share ten seconds of rest only after an audible entrance', () => {
    const voice = vi.fn().mockReturnValueOnce(undefined).mockReturnValue(0.15);
    const scene = new Arrangement();
    scene.place(tee, 1, true, voice);
    scene.place(tee, 3, false, voice);
    scene.place(square, 5, true, voice);
    scene.place(tee, 7, true, voice);
    scene.place(square, 16, true, voice);
    scene.place(square, 17, true, voice);
    scene.place(square, 19, true, voice);
    expect(voice.mock.calls).toEqual([['O'], ['T'], ['O']]);
  });
  it('abandons busy passages and makes room for the eight without delaying the theme', () => {
    const voice = vi.fn(() => 0.12);
    const scene = new Arrangement();
    scene.place(row, 1, false, voice);
    scene.place(row, 1.7, false, voice);
    scene.place(row, 3, false, voice);
    scene.place({ ...row, accent: 'eight', level: 1 }, 4, false, voice);
    scene.place(row, 5.6, false, voice);
    scene.place({ ...row, accent: 'level' }, 7, false, voice);
    expect(voice.mock.calls).toEqual([
      ['row'],
      ['quiet'],
      ['quiet'],
      ['quiet'],
      ['quiet'],
      ['level'],
    ]);
  });
  it('caps the immediate motif at step four and replaces it on a simultaneous level change', () => {
    const playSfx = vi.fn();
    const playAnswer = vi.fn(() => 0.15);
    const emit = audioEventHandler({ playSfx, playAnswer });
    for (let combo = 0; combo < 5; combo++)
      emit({ ...row, clear: { ...row.clear!, combo } }, combo + 1);
    expect(emit({ ...row, accent: 'level', level: 1 }, 6)).toBe(0.15);
    expect(emit({ ...row, accent: 'eight', level: 2 }, 7)).toBeUndefined();
    expect(playSfx.mock.calls.flat()).toEqual([
      'line_clear',
      'combo_2',
      'combo_3',
      'combo_4',
      'combo_4',
      'level_up',
      'eight',
    ]);
    expect(playAnswer.mock.calls.slice(-2)).toEqual([['level'], ['quiet']]);
  });
  it('chooses all five endings per bar and follows the return to the opening chord', () => {
    for (let chord = 0; chord < 4; chord++) {
      const start = chord * bar;
      expect([0, 3.5, 3, 2.5, 2].map((step) => cadenceIndex(start + step * beat))).toEqual(
        [0, 1, 2, 3, 4].map((take) => 5 * chord + take),
      );
      expect(phraseIndex(start + beat)).toBe(2 * chord);
      expect(phraseIndex(start + 3 * beat)).toBe(2 * chord + 1);
    }
    expect(cadenceIndex(4 * bar)).toBe(0);
  });
});
