import type { Response } from './Arrangement';
import { beat, nextBeat, phraseIndex } from './timing';

/** A short rise and fall leaves the underlying melody and bass untouched. */
function fade(param: AudioParam, at: number, duration: number, from: number, to: number): void {
  param.setValueAtTime(from, at);
  for (let i = 1; i <= 16; i++) {
    const mix = (1 - Math.cos((Math.PI * i) / 16)) / 2;
    param.linearRampToValueAtTime(from + (to - from) * mix, at + (duration * i) / 16);
  }
}

/** Match the phase of a three-bar level response or play one short phrase on the next beat. */
export function scheduleAnswer(
  kind: Exclude<Response, 'quiet'>,
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  output: GainNode,
  origin: number,
  busyUntil: number,
) {
  const position = ctx.currentTime - origin;
  const entry = nextBeat(position);
  const when = origin + entry;
  if (when < busyUntil) return;
  const level = kind === 'level';
  const duration = level ? 12 * beat : buffer.duration / 8;
  const end = when + duration;
  const source = ctx.createBufferSource();
  const voice = ctx.createGain();
  source.buffer = buffer;
  source.loop = level;
  source.connect(voice);
  voice.connect(output);
  if (level) {
    voice.gain.value = 0;
    fade(voice.gain, when, 1.5 * beat, 0, 1);
    fade(voice.gain, end - 2.5 * beat, 2.5 * beat, 1, 0);
  }
  let ended = false;
  source.onended = () => {
    ended = true;
    source.disconnect();
    voice.disconnect();
  };
  if (level) source.start(when, entry % buffer.duration);
  else source.start(when, phraseIndex(entry) * duration, duration);
  source.stop(end);
  return {
    end,
    delay: entry - position,
    /** Cancel a future entrance or release a sounding phrase on pause or restart. */
    release(gentle = false) {
      const now = ctx.currentTime;
      if (ended || now >= end) return;
      if (now <= when) {
        source.stop(now);
        return;
      }
      const tail = gentle ? (level ? 1.5 : 1) * beat : 0.04;
      const gain = voice.gain;
      const value = gain.value;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(value, now);
      fade(gain, now, Math.min(end - now, tail), value, 0);
      source.stop(Math.min(end, now + tail + 0.005));
    },
  };
}
