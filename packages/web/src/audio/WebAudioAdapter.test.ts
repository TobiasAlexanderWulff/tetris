/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyAudioSettings } from './AudioProvider';
import { AudioService } from './AudioService';
import { WebAudioAdapter } from './WebAudioAdapter';
import { audioManifest } from './manifest';
import { motif } from './notes';
import type { AudioManifest } from './types';

/** Minimal fake AudioParam recording scheduled automation. */
class FakeParam {
  value = 1;
  scheduled: Array<{ type: 'set' | 'ramp'; value: number; time: number }> = [];
  cancelScheduledValues(): void {
    this.scheduled = [];
  }
  setValueAtTime(value: number, time: number): void {
    this.value = value;
    this.scheduled.push({ type: 'set', value, time });
  }
  linearRampToValueAtTime(value: number, time: number): void {
    this.scheduled.push({ type: 'ramp', value, time });
  }
}

class FakeGainNode {
  gain = new FakeParam();
  disconnected = 0;
  connect(): void {
    /* graph wiring is irrelevant for these tests */
  }
  disconnect(): void {
    this.disconnected += 1;
  }
}

class FakeBufferSource {
  buffer: AudioBuffer | null = null;
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  onended: (() => void) | null = null;
  stopCalls = 0;
  disconnected = 0;
  starts: Array<{ when: number; offset: number; duration?: number }> = [];
  connect(): void {
    /* graph wiring is irrelevant for these tests */
  }
  disconnect(): void {
    this.disconnected += 1;
  }
  start(when = 0, offset = 0, duration?: number): void {
    this.starts.push({ when, offset, duration });
  }
  lastStop?: number;
  /** A later stop replaces the original deadline, e.g. when pausing before a scheduled note. */
  stop(when = 0): void {
    this.lastStop = when;
    this.stopCalls += 1;
  }
}

class FakeAudioContext {
  sampleRate = 24000;
  /** Allocate the same mono sample storage used by menu plucks and the ending. */
  createBuffer(channels: number, length: number, rate: number): AudioBuffer {
    const data = new Float32Array(length);
    return {
      duration: length / rate,
      length,
      numberOfChannels: channels,
      getChannelData: () => data,
    } as unknown as AudioBuffer;
  }

  currentTime = 0;
  state: AudioContextState = 'running';
  destination = {} as AudioDestinationNode;
  gains: FakeGainNode[] = [];
  sources: FakeBufferSource[] = [];

  createGain(): GainNode {
    const gain = new FakeGainNode();
    this.gains.push(gain);
    return gain as unknown as GainNode;
  }

  createBufferSource(): AudioBufferSourceNode {
    const source = new FakeBufferSource();
    this.sources.push(source);
    return source as unknown as AudioBufferSourceNode;
  }

  async resume(): Promise<void> {
    /* no-op */
  }

  async decodeAudioData(): Promise<AudioBuffer> {
    return { duration: 7.5 } as AudioBuffer;
  }
}

const manifest: AudioManifest = {
  sfx: {},
  music: {
    menu: { url: '/menu.ogg', gain: 0.4, loop: true },
    theme: { url: '/theme.ogg', gain: 0.7, loop: true },
    theme_main: { url: '/lichtwechsel.wav' },
    level_answer: { url: '/answer.wav' },
  },
};

let ctx: FakeAudioContext;
let originalAudioContext: unknown;

beforeEach(() => {
  ctx = new FakeAudioContext();
  originalAudioContext = (window as unknown as { AudioContext?: unknown }).AudioContext;
  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    writable: true,
    value: class extends FakeAudioContext {
      constructor() {
        super();
        ctx = this as FakeAudioContext;
      }
    },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ arrayBuffer: async () => new ArrayBuffer(8) })),
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Object.defineProperty(window, 'AudioContext', {
    configurable: true,
    writable: true,
    value: originalAudioContext,
  });
});

/** Preload the manifest and return an adapter backed by the fake context. */
async function createAdapter(): Promise<WebAudioAdapter> {
  const adapter = new WebAudioAdapter();
  await adapter.preload(manifest);
  return adapter;
}

describe('Music across a round', () => {
  it('changes the mix without replaying the downbeat and cancels entrances on pause and replay', async () => {
    const audio = new WebAudioAdapter();
    await audio.preload(audioManifest);
    ctx.currentTime = 2;
    audio.crossfade('menu_ambient', 0.6, 'start');
    const parts = ctx.sources.slice();
    expect(parts).toHaveLength(4);
    for (const part of parts) {
      expect(part.loop).toBe(true);
      expect(part.starts).toEqual([{ when: 2, offset: 0 }]);
    }
    ctx.currentTime = 3.12;
    audio.crossfade('theme_main', 0.8, 'playing');
    expect(audio.playAnswer('level')).toBeGreaterThan(0);
    const reply = ctx.sources.at(-1)!;
    audio.crossfade('menu_ambient', 0.6, 'paused');
    expect(reply.lastStop).toBe(ctx.currentTime);
    expect(ctx.gains.slice(4, 8).map((node) => node.gain.scheduled.at(-1)?.value)).toEqual([
      0.24, 0, 0, 1,
    ]);
    ctx.currentTime = 5;
    audio.crossfade('theme_main', 0.8, 'playing');
    audio.crossfade('menu_ambient', 0.6, 'record');
    const ending = ctx.sources.at(-1)!;
    expect(ending.starts[0]!.when).toBeGreaterThan(ctx.currentTime);
    audio.crossfade('theme_main', 0.8, 'playing');
    expect(ending.stopCalls).toBe(1);
    expect(ctx.sources).toHaveLength(parts.length + 2);
    expect(parts.every((s) => s.stopCalls === 0 && s.starts.length === 1)).toBe(true);
  });

  it('keeps confirmations and the musical ending on independently mutable buses', async () => {
    const audio = new WebAudioAdapter();
    await audio.preload(audioManifest);
    audio.crossfade('theme_main', 0.8, 'playing');
    audio.setBusVolume('sfx', 0);
    audio.playMenu('open', 1);
    expect(ctx.sources).toHaveLength(4);
    audio.crossfade('menu_ambient', 0.6, 'game-over');
    expect(ctx.sources).toHaveLength(5);
    audio.setBusVolume('music', 0);
    expect(ctx.sources.at(-1)?.stopCalls).toBe(1);
    audio.setBusVolume('sfx', 1);
    audio.playMenu('start', 0);
    expect(ctx.sources).toHaveLength(6);
    audio.setMuted(true);
    audio.playMenu('open', 0);
    expect(ctx.sources).toHaveLength(6);
  });

  it('makes hover softer than navigation and gives both confirmations a separate interval', () => {
    const step = motif('move', 1, 0);
    const hover = motif('hover', 1, 0);
    expect(hover[0]![1]).toBe(step[0]![1]);
    expect(hover[0]![3]).toBeLessThan(step[0]![3]);
    const start = motif('start', 0, 0);
    const open = motif('open', 0, 0);
    expect(start[1]![1] - start[0]![1]).toBeGreaterThan(open[1]![1] - open[0]![1]);
  });
});

describe('WebAudioAdapter music transitions', () => {
  it('keeps the previous track playing until the crossfade finishes', async () => {
    vi.useFakeTimers();
    const adapter = await createAdapter();
    adapter.startMusic('menu', {});
    const prev = ctx.sources[0]!;

    adapter.crossfade('theme', 0.5);

    // The old source must not be cut off when the new track starts.
    expect(prev.stopCalls).toBe(0);
    expect(prev.disconnected).toBe(0);

    vi.advanceTimersByTime(500);
    expect(prev.stopCalls).toBe(0);
    vi.advanceTimersByTime(40);
    expect(prev.stopCalls).toBe(1);
  });

  it('ramps both tracks and honors the per-track gain', async () => {
    vi.useFakeTimers();
    const adapter = await createAdapter();
    adapter.startMusic('menu', {});
    const prevGain = ctx.gains[3]!;

    adapter.crossfade('theme', 0.5);
    const nextGain = ctx.gains[4]!;

    expect(nextGain.gain.scheduled).toEqual(
      expect.arrayContaining([{ type: 'ramp', value: 0.7, time: 0.5 }]),
    );
    expect(prevGain.gain.scheduled).toEqual(
      expect.arrayContaining([{ type: 'ramp', value: 0, time: 0.5 }]),
    );
  });

  it('startMusic still replaces the current track immediately', async () => {
    const adapter = await createAdapter();
    adapter.startMusic('menu', {});
    const prev = ctx.sources[0]!;

    adapter.startMusic('theme', {});

    expect(prev.stopCalls).toBe(1);
    expect(ctx.sources).toHaveLength(2);
  });

  it('ignores unknown tracks without stopping the current music', async () => {
    const adapter = await createAdapter();
    adapter.startMusic('menu', {});
    const prev = ctx.sources[0]!;

    adapter.startMusic('missing', {});
    adapter.crossfade('missing', 0.5);

    expect(prev.stopCalls).toBe(0);
    expect(ctx.sources).toHaveLength(1);
  });
});

describe('WebAudioAdapter volume and mute', () => {
  /** Return the scheduled target rather than assuming that a ramp has already finished. */
  function target(bus: number): number {
    const gain = ctx.gains[bus]!.gain;
    return gain.scheduled[gain.scheduled.length - 1]?.value ?? gain.value;
  }

  it('starts with the saved levels without opening a context before the first gesture', async () => {
    const adapter = new WebAudioAdapter();
    adapter.setBusVolume('master', 0.25);
    adapter.setBusVolume('music', 0);
    adapter.setBusVolume('sfx', 0.5);
    adapter.setMuted(true);
    expect(ctx.gains).toHaveLength(0);
    await adapter.resume();
    expect([target(0), target(1), target(2)]).toEqual([0, 0, 0.5]);
    adapter.setMuted(false);
    expect(target(0)).toBe(0.25);
  });

  it('uses the requested level even if the AudioParam still reports the previous value', async () => {
    const adapter = await createAdapter();
    adapter.setBusVolume('master', 0);
    ctx.gains[0]!.gain.value = 0.8;
    adapter.setMuted(false);
    expect(target(0)).toBe(0);
    adapter.setMuted(true);
    ctx.gains[0]!.gain.value = 0;
    adapter.setMuted(false);
    expect(target(0)).toBe(0);
  });

  it('uses the audio clock to retarget an ongoing ramp without restarting unchanged levels', async () => {
    const adapter = await createAdapter();
    const gain = ctx.gains[0]!.gain;
    const hold = vi.fn();
    Object.assign(gain, { cancelAndHoldAtTime: hold });
    adapter.setBusVolume('master', 0.1);
    ctx.currentTime = 0.01;
    adapter.setBusVolume('master', 0.25);
    adapter.setBusVolume('master', 0.25);
    adapter.setMuted(false);
    expect(hold.mock.calls).toEqual([[0], [0.01]]);
    expect(gain.scheduled).toEqual([
      { type: 'ramp', value: 0.1, time: 0.02 },
      { type: 'ramp', value: 0.25, time: 0.03 },
    ]);
  });

  it('keeps constant input silent until unmute and restores a quarter of full amplitude', async () => {
    const service = new AudioService(await createAdapter());
    /** Apply provider updates and sample the settled output for a unit input per bus. */
    function sample(master: number, muted: boolean, music = 1, sfx = 1) {
      applyAudioSettings(service, { master, music, sfx, muted });
      return [target(0) * target(1), target(0) * target(2)];
    }
    expect(sample(1, false)).toEqual([1, 1]);
    expect(sample(0, false)).toEqual([0, 0]);
    expect(sample(1, true)).toEqual([0, 0]);
    expect(sample(0.25, true)).toEqual([0, 0]);
    expect(sample(0.25, false)).toEqual([0.25, 0.25]);
    expect(sample(0.25, false, 0, 1)).toEqual([0, 0.25]);
    expect(sample(0.25, false, 1, 0)).toEqual([0.25, 0]);
  });
});

describe('Lichtwechsel', () => {
  it('plays only the matching chord slice, without delaying a hard drop', async () => {
    const adapter = new WebAudioAdapter();
    await adapter.preload({
      ...manifest,
      sfx: { hard_drop: { url: '/drop.wav', chordSlices: true } },
    });
    ctx.currentTime = 1;
    adapter.startMusic('theme_main', {});
    for (const chord of [0, 1, 2, 3, 0]) {
      adapter.playSfx('hard_drop', {});
      expect(ctx.sources.at(-1)?.starts).toEqual([
        { when: ctx.currentTime, offset: chord * 1.875, duration: 1.875 },
      ]);
      ctx.currentTime += 1.875;
    }
  });

  it('joins the running harmony after a loop and allows time for the impact', async () => {
    const adapter = await createAdapter();
    ctx.currentTime = 2;
    adapter.startMusic('theme_main', { startAt: 7.5 });
    ctx.currentTime = 2.44;
    // The next beat is less than 72 ms away. Wait one more beat.
    expect(adapter.playAnswer('level')).toBeCloseTo(0.9375 - 0.44);
    const voice = ctx.sources[1]!;
    expect(voice.starts).toEqual([{ when: 2.9375, offset: 0.9375 }]);
    expect(voice.loop).toBe(true);
    expect(ctx.gains.at(-1)?.gain.scheduled.at(-1)).toEqual({
      type: 'ramp',
      value: 0,
      time: 2.9375 + (12 * 60) / 128,
    });
    voice.onended?.();
    expect(voice.disconnected).toBe(1);
    expect(ctx.sources[0]?.stopCalls).toBe(0);
  });

  it('skips missing or inaudible answers and cancels pending entrances on mute and pause', async () => {
    const adapter = await createAdapter();
    expect(adapter.playAnswer('level')).toBeUndefined();
    adapter.startMusic('theme_main', {});
    ctx.state = 'suspended';
    expect(adapter.playAnswer('level')).toBeUndefined();
    ctx.state = 'running';
    adapter.setBusVolume('music', 0);
    expect(adapter.playAnswer('level')).toBeUndefined();
    adapter.setBusVolume('music', 1);
    expect(adapter.playAnswer('level')).toBeDefined();
    const pending = ctx.sources[1]!;
    adapter.setMuted(true);
    expect(pending.stopCalls).toBe(2);
    expect(adapter.playAnswer('level')).toBeUndefined();
    adapter.setMuted(false);
    expect(ctx.sources).toHaveLength(2);
    adapter.playAnswer('level');
    adapter.crossfade('menu', 0.6);
    expect(ctx.sources[2]?.stopCalls).toBe(2);
    expect(adapter.playAnswer('level')).toBeUndefined();
    expect(ctx.sources).toHaveLength(4);
  });
});

describe('Combo performance', () => {
  it('lets the eight finish on the effects bus when music is silenced, then stops it on restart', async () => {
    const adapter = new WebAudioAdapter();
    await adapter.preload({
      ...manifest,
      sfx: { eight: { url: '/eight.flac' } },
      music: { ...manifest.music, answer_O: { url: '/O.flac' } },
    });
    adapter.startMusic('theme_main', {});
    ctx.currentTime = 1.2;
    expect(adapter.playAnswer('O')).toBeCloseTo(1.40625 - 1.2);
    expect(ctx.sources[1]?.starts).toEqual([{ when: 1.40625, offset: 0.9375, duration: 0.9375 }]);
    expect(adapter.playAnswer('level')).toBeUndefined();
    adapter.playSfx('eight', {});
    const reward = ctx.sources[2]!;
    expect(reward.starts).toEqual([{ when: 1.2, offset: 3 * 0.375, duration: 0.375 }]);
    adapter.setBusVolume('music', 0);
    expect(ctx.sources[1]?.stopCalls).toBe(2);
    expect(reward.stopCalls).toBe(0);
    adapter.startMusic('theme_main', {});
    expect(reward.stopCalls).toBe(1);
    adapter.playSfx('eight', {});
    adapter.setBusVolume('sfx', 0);
    expect(ctx.sources.at(-1)?.stopCalls).toBe(1);
    adapter.playSfx('eight', {});
    expect(ctx.sources).toHaveLength(5);
  });
  it('uses the four-row accent if the flourish is unavailable and drops blocked entrances', async () => {
    const adapter = new WebAudioAdapter();
    await adapter.preload({
      ...manifest,
      sfx: { tetris: { url: '/four.wav', chordSlices: true } },
    });
    adapter.startMusic('theme_main', {});
    expect(adapter.playAnswer('O')).toBeUndefined();
    adapter.playSfx('eight', {});
    expect(ctx.sources[1]?.starts).toEqual([{ when: 0, offset: 0, duration: 1.875 }]);
    expect(adapter.playAnswer('level')).toBeDefined();
    adapter.playAnswer('quiet');
    expect(ctx.sources.at(-1)?.stopCalls).toBe(2);
    expect(ctx.sources[0]?.stopCalls).toBe(0);
  });
  it('ends a pending answer and the eight on pause even if the menu track failed', async () => {
    vi.useFakeTimers();
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const adapter = new WebAudioAdapter();
    const fetchAsset = fetch;
    vi.stubGlobal('fetch', (url: string) =>
      url === '/menu.ogg' ? Promise.reject(new Error('missing menu')) : fetchAsset(url),
    );
    try {
      await adapter.preload({ ...manifest, sfx: { eight: { url: '/eight.flac' } } });
      expect(warning).toHaveBeenCalledWith('[audio] failed to load', 'music:menu');
    } finally {
      warning.mockRestore();
    }
    adapter.startMusic('theme_main', {});
    adapter.playAnswer('level');
    adapter.playSfx('eight', {});
    adapter.crossfade('menu', 0.6);
    expect(ctx.sources.map((s) => s.stopCalls)).toEqual([0, 2, 1]);
    vi.advanceTimersByTime(600);
    expect(ctx.sources[0]?.stopCalls).toBe(1);
    expect(adapter.playAnswer('level')).toBeUndefined();
  });
});
