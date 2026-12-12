import type { AudioManifest, IAudioAdapter } from './types';

/** Gain controls shared by the live and offline graphs. */
type Bus = 'master' | 'music' | 'sfx';

/** Own the audio context, decoded buffers and the independent music and effect buses. */
export class WebAudioAdapter implements IAudioAdapter {
  private ctx: AudioContext | OfflineAudioContext | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private readonly levels = { master: 0.8, music: 0.6, sfx: 0.9 };
  private muted = false;
  private manifest: AudioManifest | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private currentMusic: { id: string; node: AudioBufferSourceNode; gain: GainNode } | null = null;

  /** Use a live browser context by default, or an offline context for sample-level tests. */
  constructor(
    private readonly createContext: () => AudioContext | OfflineAudioContext = browserContext,
  ) {}

  /** Lazily create the audio context and bus graph. */
  private ensureCtx(): AudioContext | OfflineAudioContext {
    if (!this.ctx) {
      const ctx = this.createContext();
      const master = ctx.createGain();
      const music = ctx.createGain();
      const sfx = ctx.createGain();
      music.connect(master);
      sfx.connect(master);
      master.connect(ctx.destination);
      this.buses = { master, music, sfx };
      master.gain.value = this.target('master');
      music.gain.value = this.target('music');
      sfx.gain.value = this.target('sfx');
      this.ctx = ctx;
    }
    return this.ctx;
  }

  /** Preload and decode manifest assets. */
  async preload(manifest: AudioManifest): Promise<void> {
    this.manifest = manifest;
    // No-op if empty
    if (!manifest || (!Object.keys(manifest.sfx).length && !Object.keys(manifest.music).length))
      return;
    const ctx = this.ensureCtx();
    const entries: [string, string][] = [
      ...Object.entries(manifest.sfx).map(
        ([id, def]) => [`sfx:${id}`, def.url] as [string, string],
      ),
      ...Object.entries(manifest.music).map(
        ([id, def]) => [`music:${id}`, def.url] as [string, string],
      ),
    ];
    // Fetch in parallel; allow failures to be caught per asset.
    await Promise.allSettled(
      entries.map(async ([key, url]) => {
        try {
          const res = await fetch(url);
          const arr = await res.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr.slice(0));
          this.buffers.set(key, buf);
        } catch (err) {
          // Tolerate missing/decoding failures; leave buffer absent.
          // eslint-disable-next-line no-console
          console.warn('[audio] failed to load', url, err);
        }
      }),
    );
  }

  /** Resume audio context after a user gesture. */
  async resume(): Promise<void> {
    const ctx = this.ensureCtx();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  /** Play a decoded one‑shot SFX buffer. */
  playSfx(id: string, opts: { detuneCents?: number; gain?: number }): void {
    if (!this.manifest) return;
    const def = this.manifest.sfx[id];
    if (!def) return;
    const key = `sfx:${id}`;
    const buf = this.buffers.get(key);
    if (!buf) return;

    const ctx = this.ensureCtx();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    const base = def.gain ?? 1;
    g.gain.value = (opts.gain ?? 1) * base;
    if (typeof src.detune !== 'undefined' && opts.detuneCents) src.detune.value = opts.detuneCents;
    src.connect(g);
    g.connect(this.buses!.sfx);
    const when = ctx.currentTime;
    src.start(when);
    // Auto stop
    src.onended = () => {
      try {
        src.disconnect();
        g.disconnect();
      } catch {
        /* ignore */
      }
    };
  }

  /**
   * Create and start a music source without replacing the current track.
   * Callers decide whether the source replaces or overlaps the current one.
   */
  private createMusicSource(
    id: string,
    opts: { loop?: boolean; startAt?: number },
  ): { id: string; node: AudioBufferSourceNode; gain: GainNode } | null {
    if (!this.manifest) return null;
    const def = this.manifest.music[id];
    if (!def) return null;
    const buf = this.buffers.get(`music:${id}`);
    if (!buf) return null;

    const ctx = this.ensureCtx();
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = def.gain ?? 1;
    src.connect(g);
    g.connect(this.buses!.music);

    src.loop = opts.loop ?? def.loop ?? true;
    if (def.loopStart != null) src.loopStart = def.loopStart;
    if (def.loopEnd != null) src.loopEnd = def.loopEnd;
    src.start(ctx.currentTime, opts.startAt ?? 0);
    return { id, node: src, gain: g };
  }

  /** Stop and disconnect a music track immediately. */
  private disposeTrack(track: { node: AudioBufferSourceNode; gain: GainNode }): void {
    try {
      track.node.stop();
      track.node.disconnect();
      track.gain.disconnect();
    } catch {
      /* ignore */
    }
  }

  /** Start a music track, replacing any existing one. */
  startMusic(id: string, opts: { loop?: boolean; startAt?: number }): void {
    // Validate/start the replacement first so a bad id leaves current music alone.
    const next = this.createMusicSource(id, opts);
    if (!next) return;
    if (this.currentMusic) this.disposeTrack(this.currentMusic);
    this.currentMusic = next;
  }

  /** Stop current music, optionally fading out. */
  stopMusic(opts: { fadeSec?: number }): void {
    if (!this.currentMusic) return;
    const ctx = this.ensureCtx();
    const { node, gain } = this.currentMusic;
    const fade = Math.max(0, opts.fadeSec ?? 0);
    if (fade > 0) {
      const now = ctx.currentTime;
      try {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + fade);
      } catch {
        /* ignore */
      }
      setTimeout(() => {
        try {
          node.stop();
          node.disconnect();
          gain.disconnect();
        } catch {
          /* ignore */
        }
      }, fade * 1000);
    } else {
      this.disposeTrack(this.currentMusic);
    }
    this.currentMusic = null;
  }

  /** Crossfade from current track to a new one over the given seconds. */
  crossfade(toId: string, seconds: number): void {
    // Start the replacement without touching the current track; the previous
    // track must keep playing while both gains ramp.
    const next = this.createMusicSource(toId, {});
    if (!next) return;
    const prev = this.currentMusic;
    this.currentMusic = next;
    const ctx = this.ensureCtx();
    const dur = Math.max(0.1, seconds);
    const now = ctx.currentTime;
    const targetGain = this.manifest?.music[toId]?.gain ?? 1;
    try {
      next.gain.gain.cancelScheduledValues(now);
      next.gain.gain.setValueAtTime(0, now);
      next.gain.gain.linearRampToValueAtTime(targetGain, now + dur);
    } catch {
      /* ignore */
    }
    if (prev) {
      try {
        prev.gain.gain.cancelScheduledValues(now);
        prev.gain.gain.setValueAtTime(prev.gain.gain.value, now);
        prev.gain.gain.linearRampToValueAtTime(0, now + dur);
      } catch {
        /* ignore */
      }
      // Stop only the previous node after the fade, without touching current
      setTimeout(
        () => {
          this.disposeTrack(prev);
        },
        dur * 1000 + 30,
      );
    }
  }

  /** Change a requested level even while the output is muted or the context is not ready. */
  setBusVolume(kind: Bus, value: number): void {
    if (this.levels[kind] === value) return;
    this.levels[kind] = value;
    if (kind !== 'master' || !this.muted) this.rampBus(kind);
  }

  /** Mute the output independently of the requested master volume. */
  setMuted(flag: boolean): void {
    if (this.muted === flag) return;
    this.muted = flag;
    this.rampBus('master');
  }

  /** The current AudioParam may be mid-ramp. Only user settings determine the destination. */
  private target(kind: Bus): number {
    return kind === 'master' && this.muted ? 0 : this.levels[kind];
  }

  /** Retarget a gain over 20 ms, preserving the current amplitude during rapid edits. */
  private rampBus(kind: Bus): void {
    if (!this.ctx || !this.buses) return;
    const gain = this.buses[kind].gain;
    const now = this.ctx.currentTime;
    if (typeof gain.cancelAndHoldAtTime === 'function') {
      gain.cancelAndHoldAtTime(now);
    } else {
      const current = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(current, now);
    }
    gain.linearRampToValueAtTime(this.target(kind), now + 0.02);
  }
}

/** Open a live context after the first user gesture. */
function browserContext(): AudioContext {
  const browser = window as Window &
    typeof globalThis & { webkitAudioContext?: typeof AudioContext };
  const Context = browser.AudioContext ?? browser.webkitAudioContext;
  if (!Context) throw new Error('Web Audio is not supported in this environment');
  return new Context({ latencyHint: 'interactive' });
}
