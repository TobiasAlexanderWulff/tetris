import type { MenuCue } from './notes';
import type { Response } from './Arrangement';
/**
 * Audio manifest types describing available SFX and music assets.
 */
export type MusicScene = 'start' | 'playing' | 'paused' | 'game-over' | 'record';

export interface SfxDef {
  /** Public URL to the audio file. */
  url: string;
  /** Linear gain multiplier for this SFX (0..1). */
  gain?: number;
  /** Four equal slices, one for each bar in the harmonic cycle of Lichtwechsel. */
  chordSlices?: boolean;
  /** Maximum concurrent voices allowed for this SFX. */
  maxPoly?: number;
}

export interface MusicDef {
  /** Public URL to the audio file. */
  url: string;
  /** Linear gain multiplier for this track (0..1). */
  gain?: number;
  /** Enable native loop. */
  loop?: boolean;
  /** Loop start position in seconds. */
  loopStart?: number;
  /** Loop end position in seconds. */
  loopEnd?: number;
}

export interface AudioManifest {
  sfx: Record<string, SfxDef>;
  music: Record<string, MusicDef>;
}

/**
 * Public audio control surface used by the app.
 */
export interface IAudio {
  /** Return the scheduled delay in seconds if the theme is running. */
  playAnswer?(kind: Response): number | undefined;
  /** A direct selection or confirmation never waits for sample loading. */
  playMenu?(kind: MenuCue, index: number): void;
  /** Preload and decode assets from a manifest. */
  preload(manifest: AudioManifest): Promise<void>;
  /** Ensure the audio context is resumed after a user gesture. */
  resumeOnUserGesture(): Promise<void>;

  /** Play a one‑shot sound effect by id. */
  playSfx(id: string, opts?: { detuneCents?: number; gain?: number }): void;
  /** Start or switch music to the given track immediately. */
  playMusic(id: string, opts?: { loop?: boolean; startAt?: number }): void;
  /** Stop current music with an optional fade time. */
  stopMusic(opts?: { fadeSec?: number }): void;
  /** Crossfade from current music to another. */
  crossfade(toId: string, seconds: number, scene?: MusicScene): void;

  /**
   * Play the given music only if no track is currently active and no switch is pending.
   * Useful for default menu ambience that should not override an explicit gameplay request.
   */
  playIfIdle(id: string, opts?: { loop?: boolean; startAt?: number }): void;

  /** Set linear volume (0..1) for a given bus. */
  setVolume(kind: 'master' | 'music' | 'sfx', value: number): void;
  /** Mute or unmute all output (preserves volume settings). */
  muteAll(flag: boolean): void;
}

/**
 * Adapter interface to abstract Web Audio details for testing.
 */
export interface IAudioAdapter {
  /** Schedule the extra music voice relative to the live track. */
  playAnswer?(kind: Response): number | undefined;
  /** A direct selection or confirmation never waits for sample loading. */
  playMenu?(kind: MenuCue, index: number): void;
  /** Release pending music as soon as both base tracks are available. */
  preload(manifest: AudioManifest, tracksReady?: () => void): Promise<void>;
  resume(): Promise<void>;

  playSfx(id: string, opts: { detuneCents?: number; gain?: number }): void;
  startMusic(id: string, opts: { loop?: boolean; startAt?: number }): void;
  stopMusic(opts: { fadeSec?: number }): void;
  crossfade(toId: string, seconds: number, scene?: MusicScene): void;

  setBusVolume(kind: 'master' | 'music' | 'sfx', value: number): void;
  setMuted(flag: boolean): void;
}
