/** A quarter note is shared by the theme, its responses and the window lights. */
export const beat = 60 / 128;
export const bar = 4 * beat;

/** Leave at least 72 ms between the immediate impact and a musical response. */
export function nextBeat(seconds: number): number {
  return Math.ceil((seconds + 0.072) / beat) * beat;
}

/** All of the cue banks follow the same four-bar cycle, including after a loop. */
export function chordAt(seconds: number): number {
  return Math.floor(seconds / bar) % 4;
}

/** Each chord has five eight-row takes. Zero stays put, 1..4 switch harmony mid-figure. */
export function cadenceIndex(seconds: number): number {
  const chord = chordAt(seconds);
  const crossing =
    [0.625, 1, 1.5, 2].findIndex((offset) => chordAt(seconds + offset * beat) !== chord) + 1;
  return chord * 5 + crossing;
}

/** The fourth beat carries the second half of a short answer into the next chord. */
export function phraseIndex(entry: number): number {
  return chordAt(entry) * 2 + Number(entry % bar === 3 * beat);
}
