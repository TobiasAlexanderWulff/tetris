import type { MusicScene } from './types';
import { beat } from './timing';

/** One shared clock for the bass, percussion, lead and nocturne from the listening study. */
export const parts = ['harmony', 'drums', 'theme_main', 'menu_ambient'] as const;

/** Gain and fade duration per part, in the order above. */
function levels(scene: MusicScene) {
  switch (scene) {
    case 'start':
      return [
        [0.46, beat],
        [0, beat],
        [0.22, beat],
        [0.74, beat],
      ] as const;
    case 'playing':
      return [
        [1, 0.73 * beat],
        [1, 0.78 * beat],
        [1, beat],
        [0, 0.83 * beat],
      ] as const;
    case 'paused':
      return [
        [0.24, 1.9 * beat],
        [0, 0.58 * beat],
        [0, 1.32 * beat],
        [1, 1.6 * beat],
      ] as const;
    default:
      return [
        [0.18, 0.53],
        [0, 0.14],
        [0, 0.24],
        [0.42, 1.35],
      ] as const;
  }
}

/** Retarget even a half-completed ramp without jumping back to its original level. */
function fade(param: AudioParam, now: number, to: number, seconds: number) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
  else {
    const value = param.value;
    param.cancelScheduledValues(now);
    param.setValueAtTime(value, now);
  }
  param.linearRampToValueAtTime(to, now + seconds);
}

/** Start the loops on a single sample. Pause and resume only change their relative levels. */
export function createScore(
  ctx: BaseAudioContext,
  buffers: Map<string, AudioBuffer>,
  output: GainNode,
  initial: MusicScene,
  offset = 0,
) {
  const gain = ctx.createGain();
  gain.connect(output);
  const start = ctx.currentTime;
  const voices = parts.map((name, i) => {
    const buffer = buffers.get('music:' + name);
    if (!buffer) return;
    const source = ctx.createBufferSource(),
      channel = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    channel.gain.value = levels(initial)[i]![0];
    source.connect(channel);
    channel.connect(gain);
    source.start(start, offset % buffer.duration);
    return { source, channel };
  });
  return {
    origin: start - offset,
    gain,
    /** Follow the current bar when moving between game, menu, result and pause. */
    mix(scene: MusicScene) {
      const target = levels(scene);
      const now = ctx.currentTime;
      voices.forEach((v, i) => {
        if (v) fade(v.channel.gain, now, target[i]![0], target[i]![1]);
      });
    },
    /** Release the whole synchronized group when its audio service stops. */
    dispose() {
      for (const voice of voices) {
        if (!voice) continue;
        voice.source.stop();
        voice.source.disconnect();
        voice.channel.disconnect();
      }
      gain.disconnect();
    },
  };
}
