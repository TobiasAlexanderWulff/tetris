import { parts } from './Score';
import type { AudioManifest } from './types';

/** Keep the generated banks at 24 kHz. Resample only the voices that actually play. */
function bankDecoder(ctx: BaseAudioContext): BaseAudioContext {
  if (ctx.sampleRate > 24000 && typeof OfflineAudioContext !== 'undefined') {
    try {
      return new OfflineAudioContext(2, 1, 24000);
    } catch {
      return ctx;
    }
  }
  return ctx;
}

/** Start the selected track as soon as the base music is ready. Cues can join as they load. */
export async function loadBuffers(
  ctx: BaseAudioContext,
  manifest: AudioManifest,
  buffers: Map<string, AudioBuffer>,
  tracksReady?: () => void,
) {
  const start = performance.now();
  const native = bankDecoder(ctx);
  let bytes = 0;
  /** Isolate decoding failures so that a single missing cue never blocks a game. */
  async function decode(key: string, url: string) {
    try {
      const response = await fetch(url);
      const data = await response.arrayBuffer();
      bytes += data.byteLength;
      const bank =
        url.endsWith('.wav') ||
        url.endsWith('.flac') ||
        url.startsWith('data:audio/wav') ||
        url.startsWith('data:audio/flac');
      buffers.set(key, await (bank ? native : ctx).decodeAudioData(data));
    } catch {
      console.warn('[audio] failed to load', key);
    }
  }
  const essential = new Set<string>(parts);
  const tracks: Promise<void>[] = [];
  const cues: Promise<void>[] = [];
  for (const [id, def] of Object.entries(manifest.music)) {
    if (essential.has(id)) tracks.push(decode('music:' + id, def.url));
  }
  for (const [id, def] of Object.entries(manifest.sfx)) cues.push(decode('sfx:' + id, def.url));
  for (const [id, def] of Object.entries(manifest.music)) {
    if (!essential.has(id)) cues.push(decode('music:' + id, def.url));
  }
  await Promise.all(tracks);
  const tracksMs = performance.now() - start;
  tracksReady?.();
  await Promise.all(cues);
  const decoded = [...buffers.values()].reduce(
    (sum, b) => sum + b.length * b.numberOfChannels * Float32Array.BYTES_PER_ELEMENT,
    0,
  );
  return { count: buffers.size, bytes, decoded, ms: performance.now() - start, tracksMs };
}
