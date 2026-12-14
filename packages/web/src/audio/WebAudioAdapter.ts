import { createScore } from './Score';
import { coda, MenuSounds, type MenuCue } from './notes';
import { cadenceIndex, chordAt } from './timing';
import { scheduleAnswer } from './Countervoice';
import { loadBuffers } from './buffers';
import type { Response } from './Arrangement';
import type { MusicScene, AudioManifest, IAudioAdapter } from './types';

/** Gain controls shared by the live and offline graphs. */
type Bus = 'master' | 'music' | 'sfx';

/** A track carries the exact audio-clock origin used for sample-aligned answers. */
interface Track {
  id: string;
  dispose(): void;
  mix?: (scene: MusicScene) => void;
  gain: GainNode;
  origin: number;
}

/** Own the audio context, decoded buffers and the independent music and effect buses. */
export class WebAudioAdapter implements IAudioAdapter {
  private ctx: AudioContext | OfflineAudioContext | null = null;
  private buses: Record<Bus, GainNode> | null = null;
  private readonly levels = { master: 0.8, music: 0.6, sfx: 0.9 };
  private muted = false;
  private manifest: AudioManifest | null = null;
  private buffers = new Map<string, AudioBuffer>();
  private currentMusic: Track | null = null;
  private answer?: ReturnType<typeof scheduleAnswer>;
  private menu?: MenuSounds;
  private stopCoda?: () => void;
  private stopCadence?: () => void;
  /** Last completed preload, used by the local audio probe. */
  sampleStats?: Awaited<ReturnType<typeof loadBuffers>>;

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
  async preload(manifest: AudioManifest, tracksReady?: () => void): Promise<void> {
    this.manifest = manifest;
    // No-op if empty
    if (!manifest || (!Object.keys(manifest.sfx).length && !Object.keys(manifest.music).length))
      return;
    this.buffers = new Map();
    this.sampleStats = await loadBuffers(this.ensureCtx(), manifest, this.buffers, tracksReady);
  }

  /** Resume audio context after a user gesture. */
  async resume(): Promise<void> {
    const ctx = this.ensureCtx();
    if (ctx.state === 'suspended') await ctx.resume();
  }

  /** Only a user gesture can arm the context. A bare hover remains silent until then. */
  playMenu(kind: MenuCue, index: number) {
    const ctx = this.ctx;
    if (!ctx || ctx.state === 'closed' || !this.target('master') || !this.target('sfx')) return;
    if (kind === 'hover' && ctx.state !== 'running') return;
    this.menu ??= new MenuSounds(ctx, this.buses!.sfx);
    this.menu.play(kind, index, ctx.currentTime - (this.currentMusic?.origin ?? ctx.currentTime));
  }

  /** Play a decoded one‑shot SFX buffer. */
  playSfx(id: string, opts: { detuneCents?: number; gain?: number }): void {
    if (!this.manifest) return;
    if (id === 'eight' && !this.buffers.has('sfx:eight')) id = 'tetris';
    const def = this.manifest.sfx[id];
    if (!def) return;
    const key = `sfx:${id}`;
    const buf = this.buffers.get(key);
    if (!buf || !this.target('master') || !this.target('sfx')) return;

    const ctx = this.ensureCtx();
    if (!('startRendering' in ctx) && ctx.state !== 'running') return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    const base = def.gain ?? 1;
    g.gain.value = (opts.gain ?? 1) * base;
    if (typeof src.detune !== 'undefined' && opts.detuneCents) src.detune.value = opts.detuneCents;
    src.connect(g);
    g.connect(this.buses!.sfx);
    const when = ctx.currentTime;
    const track = this.currentMusic;
    const elapsed = track?.id === 'theme_main' ? when - track.origin : 0;
    /** Release the previous flourish independently of music, impact and user gain. */
    const release = () => {
      const now = ctx.currentTime;
      g.gain.setValueAtTime(g.gain.value, now);
      g.gain.linearRampToValueAtTime(0, now + 0.085);
      src.stop(now + 0.09);
    };
    if (id === 'eight') {
      this.stopCadence?.();
      this.stopCadence = release;
      const duration = buf.duration / 20;
      src.start(when, cadenceIndex(elapsed) * duration, duration);
    } else if (def.chordSlices) {
      const duration = buf.duration / 4;
      src.start(when, chordAt(elapsed) * duration, duration);
    } else src.start(when);
    src.onended = () => {
      if (this.stopCadence === release) this.stopCadence = undefined;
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
  private createMusicSource(id: string, opts: { loop?: boolean; startAt?: number }): Track | null {
    if (!this.manifest) return null;
    const def = this.manifest.music[id];
    if (!def) return null;
    if (this.manifest.music.harmony && (id === 'theme_main' || id === 'menu_ambient')) {
      const ctx = this.ensureCtx();
      return {
        id,
        ...createScore(
          ctx,
          this.buffers,
          this.buses!.music,
          id === 'theme_main' ? 'playing' : 'start',
          opts.startAt,
        ),
      };
    }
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
    const when = ctx.currentTime;
    const offset = opts.startAt ?? 0;
    src.start(when, offset);
    return {
      id,
      gain: g,
      origin: when - offset,
      /** Release a single music track and its gain. */
      dispose() {
        src.stop();
        src.disconnect();
        g.disconnect();
      },
    };
  }

  /** Stop and disconnect a music track immediately. */
  private disposeTrack(track: Track): void {
    try {
      track.dispose();
    } catch {
      /* ignore */
    }
  }

  /** Share the live track clock and gain. Busy or inaudible replies are discarded. */
  playAnswer(kind: Response): number | undefined {
    if (kind === 'quiet') {
      this.answer?.release(true);
      this.answer = undefined;
      return;
    }
    const track = this.currentMusic;
    const buffer = this.buffers.get(
      kind === 'level' ? 'music:level_answer' : 'music:answer_' + kind,
    );
    if (!buffer || !this.ctx || track?.id !== 'theme_main') return;
    if (!('startRendering' in this.ctx) && this.ctx.state !== 'running') return;
    if (!this.target('master') || !this.target('music')) return;
    const next = scheduleAnswer(
      kind,
      this.ctx,
      buffer,
      track.gain,
      track.origin,
      this.answer?.end ?? 0,
    );
    if (next) this.answer = next;
    return next?.delay;
  }

  /** Cancel any lingering reactions across pauses, restarts or muted buses. */
  private endAnswer(bus?: Bus): void {
    if (bus !== 'sfx') {
      this.stopCoda?.();
      this.stopCoda = undefined;
      this.answer?.release();
      this.answer = undefined;
    }
    if (bus !== 'music') {
      this.stopCadence?.();
      this.stopCadence = undefined;
    }
  }

  /** Start a music track, replacing any existing one. */
  startMusic(id: string, opts: { loop?: boolean; startAt?: number }): void {
    // Validate/start the replacement first so a bad id leaves current music alone.
    const next = this.createMusicSource(id, opts);
    if (!next) return;
    this.endAnswer();
    if (this.currentMusic) this.disposeTrack(this.currentMusic);
    this.currentMusic = next;
  }

  /** Stop current music, optionally fading out. */
  stopMusic(opts: { fadeSec?: number }): void {
    this.endAnswer();
    if (!this.currentMusic) return;
    const ctx = this.ensureCtx();
    const prev = this.currentMusic;
    const { gain } = prev;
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
      setTimeout(() => this.disposeTrack(prev), fade * 1000);
    } else {
      this.disposeTrack(this.currentMusic);
    }
    this.currentMusic = null;
  }

  /** Crossfade from current track to a new one over the given seconds. */
  crossfade(toId: string, seconds: number, scene?: MusicScene): void {
    if (scene && this.manifest?.music.harmony) {
      const ctx = this.ensureCtx();
      this.endAnswer();
      if (this.currentMusic?.mix) {
        this.currentMusic.id = toId;
        this.currentMusic.mix(scene);
        if (
          (scene === 'game-over' || scene === 'record') &&
          this.target('master') &&
          this.target('music')
        ) {
          this.stopCoda = coda(
            ctx,
            this.currentMusic.gain,
            this.currentMusic.origin,
            scene === 'record',
          );
        }
      } else {
        this.currentMusic?.dispose();
        // Loading mid-round must never replay an earlier end or pause cue.
        this.currentMusic = {
          id: toId,
          ...createScore(ctx, this.buffers, this.buses!.music, scene),
        };
      }
      return;
    }
    // Start the replacement without touching the current track; the previous
    // track must keep playing while both gains ramp.
    const next = this.createMusicSource(toId, {});
    if (!next) {
      // A failed menu track must still end the round's replies and pending pickups.
      if (this.manifest?.music[toId]) this.stopMusic({ fadeSec: seconds });
      return;
    }
    this.endAnswer();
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
    if (!value) this.endAnswer(kind);
    if (kind !== 'master' || !this.muted) this.rampBus(kind);
  }

  /** Mute the output independently of the requested master volume. */
  setMuted(flag: boolean): void {
    if (this.muted === flag) return;
    this.muted = flag;
    if (flag) this.endAnswer();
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
