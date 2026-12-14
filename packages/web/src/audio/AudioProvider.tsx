import React from 'react';
import { useSettings, type Settings } from '../state/settings';
import type { IAudio } from './types';
import { AudioService } from './AudioService';
import { WebAudioAdapter } from './WebAudioAdapter';
import type { MenuCue } from './notes';
import { audioManifest } from './manifest';

/** Apply all four user settings in a consistent order, including during mute. */
export function applyAudioSettings(audio: IAudio, settings: Settings['audio']): void {
  audio.setVolume('master', settings.master);
  audio.setVolume('music', settings.music);
  audio.setVolume('sfx', settings.sfx);
  audio.muteAll(settings.muted);
}

/** Menus can also be rendered independently in tests without an audio graph. */
export function useMenuSound() {
  const audio = React.useContext(AudioCtx);
  return (kind: MenuCue, index = 0) => audio?.playMenu?.(kind, index);
}

const AudioCtx = React.createContext<IAudio | null>(null);

/**
 * Provides a singleton AudioService bound to WebAudio, and keeps it in sync
 * with user settings (master/music/sfx volumes and mute).
 */
export function AudioProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const { settings } = useSettings();
  const audioRef = React.useRef<IAudio | null>(null);
  const resumedRef = React.useRef(false);

  // Create service once
  if (!audioRef.current) {
    audioRef.current = new AudioService(new WebAudioAdapter());
  }

  // Sync volumes/mute from settings
  React.useEffect(() => {
    applyAudioSettings(audioRef.current!, settings.audio);
  }, [settings.audio]);

  // Resume on first user gesture (required by autoplay policies)
  React.useEffect(() => {
    const audio = audioRef.current!;
    const onGesture = () => {
      if (resumedRef.current) return;
      resumedRef.current = true;
      // The game selects the track. Loading only activates the latest pending request.
      void audio.resumeOnUserGesture().catch(() => {
        // Gameplay remains available if the browser blocks audio.
      });
      void audio.preload(audioManifest).catch(() => {
        // Keep the game usable in browsers without Web Audio.
      });
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
    window.addEventListener('pointerdown', onGesture, { passive: true, capture: true });
    window.addEventListener('keydown', onGesture, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', onGesture, true);
      window.removeEventListener('keydown', onGesture, true);
    };
  }, []);

  return <AudioCtx.Provider value={audioRef.current}>{children}</AudioCtx.Provider>;
}

/** Access the shared AudioService instance. */
export function useAudio(): IAudio {
  const ctx = React.useContext(AudioCtx);
  if (!ctx) throw new Error('useAudio must be used within AudioProvider');
  return ctx;
}
