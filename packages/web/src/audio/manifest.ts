import type { AudioManifest } from './types';

/** Local audio assets with linear per-sound trims, before the music and SFX buses. */
export const audioManifest: AudioManifest = {
  sfx: {
    rotate: { url: '/audio/sfx/rotate.wav', chordSlices: true, gain: 0.8, maxPoly: 6 },
    rotate_180: { url: '/audio/sfx/rotate_180.ogg', gain: 0.8, maxPoly: 4 },
    hard_drop: { url: '/audio/sfx/hard_drop.wav', chordSlices: true, gain: 0.75, maxPoly: 4 },
    lock: { url: '/audio/sfx/lock.wav', chordSlices: true, gain: 0.7, maxPoly: 8 },
    line_clear: { url: '/audio/sfx/line_clear.wav', chordSlices: true, gain: 1.0, maxPoly: 8 },
    tetris: { url: '/audio/sfx/tetris.wav', chordSlices: true, gain: 1.0, maxPoly: 2 },
    level_up: { url: '/audio/sfx/level_up.wav', chordSlices: true, gain: 0.9, maxPoly: 1 },
    combo_2: { url: '/audio/sfx/combo_2.wav', chordSlices: true },
    combo_3: { url: '/audio/sfx/combo_3.wav', chordSlices: true },
    combo_4: { url: '/audio/sfx/combo_4.wav', chordSlices: true },
    eight: { url: '/audio/sfx/eight.flac', gain: 0.9, maxPoly: 1 },
    hold: { url: '/audio/sfx/hold.wav', chordSlices: true, gain: 0.7, maxPoly: 2 },
  },
  music: {
    // The main theme and its countervoice share a four-bar harmonic cycle.
    theme_main: { url: '/audio/music/melody.flac', loop: true },
    harmony: { url: '/audio/music/bed.flac', loop: true },
    drums: { url: '/audio/music/drums.flac', loop: true },
    level_answer: { url: '/audio/music/level_answer.wav', loop: true },
    answer_row: { url: '/audio/music/answer_row.flac' },
    answer_T: { url: '/audio/music/answer_T.flac' },
    answer_O: { url: '/audio/music/answer_O.flac' },
    menu_ambient: { url: '/audio/music/nocturne.flac', loop: true },
  },
};
