/* @vitest-environment jsdom */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyAudioSettings } from './AudioProvider';
import { AudioService } from './AudioService';
import { WebAudioAdapter } from './WebAudioAdapter';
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
  starts: Array<{ when: number; offset: number }> = [];
  connect(): void {
    /* graph wiring is irrelevant for these tests */
  }
  disconnect(): void {
    this.disconnected += 1;
  }
  start(when = 0, offset = 0): void {
    this.starts.push({ when, offset });
  }
  stop(): void {
    this.stopCalls += 1;
  }
}

class FakeAudioContext {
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
    return {} as AudioBuffer;
  }
}

const manifest: AudioManifest = {
  sfx: {},
  music: {
    menu: { url: '/menu.ogg', gain: 0.4, loop: true },
    theme: { url: '/theme.ogg', gain: 0.7, loop: true },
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
