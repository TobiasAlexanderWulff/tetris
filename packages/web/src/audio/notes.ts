import { beat, chordAt } from './timing';

export type MenuCue = 'hover' | 'move' | 'open' | 'start';
/** Onset, MIDI pitch, length and peak amplitude. */
type Note = [number, number, number, number];
// Descending inversions of the Cm, Ab, Fm and G bars in the opening music.
const shapes = [
  [79, 75, 72],
  [80, 75, 72],
  [77, 72, 68],
  [79, 74, 71],
] as const;

/** A single chip pluck for travel, a close pair for a panel and an open interval to start. */
export function motif(kind: MenuCue, item: number, time: number): Note[] {
  const [high, mid, low] = shapes[chordAt(time + 0.016)]!;
  const step = beat / 8;
  if (kind === 'start')
    return [
      [0, low - 12, 0.16, 0.069],
      [step * 1.65, high - 12, 0.245, 0.076],
    ];
  if (kind === 'open')
    return [
      [0, low, 0.11, 0.05],
      [step, mid, 0.147, 0.055],
    ];
  return [[0, [high, mid, low][item % 3]!, 0.107, kind === 'hover' ? 0.03 : 0.042]];
}

/** Render a rounded chip tone. A very short pitch settle and the softer triangle tail share one envelope. */
function pluck(
  pcm: Float32Array,
  rate: number,
  at: number,
  note: number,
  duration: number,
  level: number,
) {
  const offset = Math.round(at * rate);
  const hz = 440 * 2 ** ((note - 69) / 12);
  for (let i = 0; i < Math.round(duration * rate); i++) {
    const t = i / rate,
      u = t / duration;
    const rise = Math.sin((Math.PI / 2) * Math.min(1, t / 0.006)) ** 2;
    const tail = Math.cos(Math.PI * 0.5 * u) ** 2 * Math.exp(-1.35 * u);
    const phase = 2 * Math.PI * hz * (t + 0.00022 * (1 - Math.exp(-t / 0.009)));
    // A softened pulse in the attack, then just the fundamental and two triangle harmonics.
    const soft = Math.sin(phase) - 0.103 * Math.sin(3 * phase) + 0.031 * Math.sin(5 * phase);
    const edge = (0.15 * Math.sin(2 * phase) + 0.053 * Math.sin(3 * phase)) * Math.exp(-t / 0.025);
    pcm[offset + i] = pcm[offset + i]! + level * rise * tail * (soft + edge);
  }
}

/** Build only the current chord's samples on demand, independent of the music gain. */
function sample(notes: Note[], rate: number) {
  const length = Math.ceil(rate * Math.max(...notes.map(([at, , d]) => at + d))) + 1;
  const pcm = new Float32Array(length);
  for (const note of notes) pluck(pcm, rate, ...note);
  return pcm;
}

/** One short-lived voice on the existing SFX bus. Never queue cursor sounds behind a confirmation. */
export class MenuSounds {
  private cache = new Map<string, AudioBuffer>();
  private last = -Infinity;
  private live?: { voice: AudioBufferSourceNode; out: GainNode };
  /** Retain the game's context and gain nodes even while the score switches to gameplay. */
  constructor(
    private ctx: BaseAudioContext,
    private bus: GainNode,
  ) {}

  /** Give a new confirmation priority over the last few milliseconds of a cursor tone. */
  play(kind: MenuCue, item: number, time: number) {
    const ctx = this.ctx,
      now = ctx.currentTime;
    const move = kind === 'hover' || kind === 'move';
    if (move && now - this.last < 0.075) return;
    const notes = motif(kind, item, time);
    const key = JSON.stringify(notes);
    if (!this.cache.has(key)) {
      const pcm = sample(notes, ctx.sampleRate);
      const data = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
      data.getChannelData(0).set(pcm);
      this.cache.set(key, data);
    }
    const previous = this.live;
    if (previous) {
      previous.out.gain.setValueAtTime(1, now);
      previous.out.gain.linearRampToValueAtTime(0, now + 0.012);
      previous.voice.stop(now + 0.013);
    }
    const voice = ctx.createBufferSource(),
      out = ctx.createGain();
    voice.buffer = this.cache.get(key)!;
    voice.connect(out);
    out.connect(this.bus);
    this.live = { voice, out };
    this.last = now;
    voice.onended = () => {
      voice.disconnect();
      out.disconnect();
      if (this.live?.voice === voice) this.live = undefined;
    };
    voice.start(now);
    return notes;
  }
}

/** Echo the current harmony. The last note settles on C, with a quiet octave for a new best. */
function tail(position: number, best: boolean): Note[] {
  const [first, second] = (
    [
      [67, 63],
      [68, 63],
      [65, 60],
      [67, 62],
    ] as const
  )[chordAt(position)]!;
  const q = beat / 2;
  const phrase: Note[] = [
    [0, first, 0.435, 0.071],
    [q, second, 0.42, 0.061],
    [q * 2, 60, 0.94, 0.068],
    [2 * q + 0.014, 55, 0.82, 0.028],
  ];
  if (best) phrase.push([3 * q, 72, 0.72, 0.041], [3 * q + 0.012, 79, 0.58, 0.018]);
  return phrase;
}

/** Place the final answer just after the impact. A new scene cancels even a future onset. */
export function coda(ctx: BaseAudioContext, bus: GainNode, origin: number, record: boolean) {
  const now = ctx.currentTime;
  const unit = beat / 4;
  const entry = Math.ceil((now - origin + 0.087) / unit) * unit;
  const pcm = sample(tail(entry, record), ctx.sampleRate);
  const voice = ctx.createBufferSource(),
    gain = ctx.createGain();
  voice.buffer = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
  voice.buffer.getChannelData(0).set(pcm);
  voice.connect(gain);
  gain.connect(bus);
  let ended = false;
  voice.onended = () => {
    ended = true;
    voice.disconnect();
    gain.disconnect();
  };
  voice.start(origin + entry);
  return () => {
    if (ended) return;
    const at = ctx.currentTime;
    gain.gain.setValueAtTime(1, at);
    gain.gain.linearRampToValueAtTime(0, at + 0.075);
    voice.stop(at < origin + entry ? at : at + 0.08);
  };
}
