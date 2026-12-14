import type { MenuCue } from './notes';
import type { Response } from './Arrangement';
import type { MusicScene, AudioManifest, IAudio, IAudioAdapter } from './types';

/**
 * AudioService coordinates music/SFX playback and mixes, delegating
 * low-level work to an injected adapter (e.g., Web Audio).
 */
export class AudioService implements IAudio {
  private adapter: IAudioAdapter;
  private manifest: AudioManifest | null = null;
  private preloaded = false;
  private pendingMusic:
    | { kind: 'start'; id: string; opts?: { loop?: boolean; startAt?: number } }
    | { kind: 'xfade'; id: string; seconds: number; scene?: MusicScene }
    | null = null;
  private currentMusic: string | null = null;
  private recent = new Map<string, number[]>();

  /** Use the monotonic browser clock or the offline mix clock for repeat limits. */
  constructor(
    adapter: IAudioAdapter,
    private readonly clock: () => number = () => performance.now(),
  ) {
    this.adapter = adapter;
  }

  /**
   * Load and decode assets from a manifest; resets internal counters.
   */
  async preload(manifest: AudioManifest): Promise<void> {
    this.manifest = manifest;
    this.recent.clear();
    this.preloaded = false;
    await this.adapter.preload(manifest, () => this.activateTracks());
    this.activateTracks();
  }

  /** Start only the latest requested track, even while the optional answers are loading. */
  private activateTracks(): void {
    if (this.preloaded) return;
    this.preloaded = true;
    if (this.pendingMusic) {
      const req = this.pendingMusic;
      this.pendingMusic = null;
      if (req.kind === 'start') this.playMusic(req.id, req.opts);
      else this.crossfade(req.id, req.seconds, req.scene);
    }
  }

  /**
   * Ensure audio context is running after a user gesture.
   */
  async resumeOnUserGesture(): Promise<void> {
    await this.adapter.resume();
  }

  /**
   * Play a one-shot SFX by id, enforcing polyphony caps and a short cooldown.
   */
  playSfx(id: string, opts?: { detuneCents?: number; gain?: number }): void {
    const definition = this.manifest?.sfx[id];
    if (!definition) return;
    // Each hard drop is a distinct lock. The adapter releases any previous eight itself.
    if (id !== 'eight') {
      const now = this.clock();
      const starts = (this.recent.get(id) ?? []).filter((time) => now - time < 100);
      if (starts.length >= (definition.maxPoly ?? 8)) return;
      if (id !== 'hard_drop' && now - (starts.at(-1) ?? -Infinity) < 40) return;
      starts.push(now);
      this.recent.set(id, starts);
    }
    this.adapter.playSfx(id, opts ?? {});
  }

  /** Send a deliberate menu gesture straight to the effects bus. */
  playMenu(kind: MenuCue, index: number) {
    this.adapter.playMenu?.(kind, index);
  }

  /** Skip missed entrances during loading instead of replaying them later. */
  playAnswer(kind: Response): number | undefined {
    if (!this.preloaded || this.currentMusic !== 'theme_main') return;
    return this.adapter.playAnswer?.(kind);
  }

  /**
   * Start playing a music track immediately, replacing any current track.
   */
  playMusic(id: string, opts?: { loop?: boolean; startAt?: number }): void {
    if (this.manifest && !this.manifest.music[id]) return;
    if (!this.preloaded) {
      this.pendingMusic = { kind: 'start', id, opts };
      return;
    }
    this.currentMusic = id;
    this.adapter.startMusic(id, { loop: opts?.loop, startAt: opts?.startAt });
  }

  /** Stop current music with optional fade-out. */
  stopMusic(opts?: { fadeSec?: number }): void {
    this.pendingMusic = null;
    this.adapter.stopMusic({ fadeSec: opts?.fadeSec ?? 0 });
    this.currentMusic = null;
  }

  /** Crossfade from current music to a new track over the given duration. */
  crossfade(toId: string, seconds: number, scene?: MusicScene): void {
    if (this.manifest && !this.manifest.music[toId]) return;
    if (!this.preloaded) {
      this.pendingMusic = { kind: 'xfade', id: toId, seconds, scene };
      return;
    }
    this.currentMusic = toId;
    this.adapter.crossfade(toId, seconds, scene);
  }

  /** Only start music if nothing is active or pending. */
  playIfIdle(id: string, opts?: { loop?: boolean; startAt?: number }): void {
    if (!this.manifest || !this.manifest.music[id]) return;
    if (!this.preloaded) return; // wait until preloaded; provider can retry later if desired
    if (this.pendingMusic) return;
    if (this.currentMusic) return;
    this.playMusic(id, opts);
  }

  /** Set linear volume for a bus and propagate to the adapter. */
  setVolume(kind: 'master' | 'music' | 'sfx', value: number): void {
    this.adapter.setBusVolume(kind, clamp01(value));
  }

  /** Mute or unmute all output without losing bus volumes. */
  muteAll(flag: boolean): void {
    this.adapter.setMuted(flag);
  }
}

/** Limit user-supplied gain to the linear range exposed by the controls. */
function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(1, n));
}
