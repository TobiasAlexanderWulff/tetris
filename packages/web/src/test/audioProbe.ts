import { applyAudioSettings } from '../audio/AudioProvider';
import { AudioService } from '../audio/AudioService';
import { audioManifest } from '../audio/manifest';
import { WebAudioAdapter } from '../audio/WebAudioAdapter';

const rate = 48000;
const step = 0.2;
/** Follow the original five measurements, then test mute edits and the two buses. */
const steps = [
  [0.8, false],
  [0, false],
  [0.8, true],
  [0.25, false],
  [0.8, false],
  [1, false],
  [1, true],
  [0.4, true],
  [0.4, false],
  [0, true],
  [0, false],
  [1, false, 0, 0.9],
  [1, false, 0.6, 0],
] as const;
const length = steps.length * rate * step;

/** Count only buffers actually decoded by the browser, excluding node and graph overhead. */
async function loadAssets(audio: AudioService, context: OfflineAudioContext): Promise<void> {
  const decode = context.decodeAudioData.bind(context);
  const expected = Object.keys(audioManifest.music).length + Object.keys(audioManifest.sfx).length;
  let bytes = 0;
  let count = 0;
  context.decodeAudioData = async (data) => {
    const buffer = await decode(data);
    bytes += buffer.numberOfChannels * buffer.length * Float32Array.BYTES_PER_ELEMENT;
    count++;
    return buffer;
  };
  await audio.preload(audioManifest);
  const assets = document.getElementById('assets')!;
  assets.textContent = `${count} von ${expected} Dateien dekodiert · ${(bytes / 2 ** 20).toFixed(2)} MiB für die Samples`;
  if (count !== expected) throw new Error('Das Manifest konnte nur teilweise geladen werden.');
}

/** Measure the peak magnitude of a steady section of one rendered channel. */
function peak(buffer: AudioBuffer, channel: number, index: number): number {
  const data = buffer.getChannelData(channel);
  const start = index * (step * rate);
  let max = 0;
  for (let frame = start + 0.05 * rate; frame < start + 0.18 * rate; frame++) {
    max = Math.max(max, Math.abs(data[frame]!));
  }
  return max;
}

/** Render the real graph with either the shipped theme or two isolated constant inputs. */
async function measure(constant: boolean): Promise<AudioBuffer> {
  const context = new OfflineAudioContext(2, length, rate);
  const audio = new AudioService(new WebAudioAdapter(() => context));
  if (constant) {
    // Replace decoding only. Both buses and all their automation remain real Web Audio nodes.
    context.decodeAudioData = async (data) => {
      const buffer = context.createBuffer(2, length, rate);
      buffer.getChannelData(new Uint8Array(data)[0]!).fill(0.5);
      return buffer;
    };
    await audio.preload({
      music: { tone: { url: 'data:application/octet-stream;base64,AA==' } },
      sfx: { impulse: { url: 'data:application/octet-stream;base64,AQ==' } },
    });
    audio.playMusic('tone');
    audio.playSfx('impulse');
  } else {
    await loadAssets(audio, context);
    audio.playMusic('theme_main');
  }
  const changes = steps.map(async ([master, muted, music = 0.6, sfx = 0.9], index) => {
    if (index) await context.suspend(index * step);
    applyAudioSettings(audio, { master, music, sfx, muted });
    if (index) await context.resume();
  });
  const result = await context.startRendering();
  await Promise.all(changes);
  return result;
}

/** Compare both paths against their linear gain targets, including absolute silence. */
async function run(): Promise<boolean> {
  const inputs = await measure(true);
  const theme = await measure(false);
  let passed = true;
  const rows = ['Zeit  Master Mute   Musik  SFX   Musik L   Effekt R  Theme L'];
  steps.forEach(([master, muted, music = 0.6, sfx = 0.9], index) => {
    const target = muted ? 0 : master;
    const left = peak(inputs, 0, index);
    const right = peak(inputs, 1, index);
    const real = peak(theme, 0, index);
    const ok =
      Math.abs(left - 0.5 * target * music) < 1e-6 &&
      Math.abs(right - 0.5 * target * sfx) < 1e-6 &&
      (target * music === 0 ? real === 0 : real > 0);
    passed &&= ok;
    rows.push(
      `${(index * step).toFixed(1)}   ${master.toFixed(2)}   ${muted ? 'an ' : 'aus'}    ${music.toFixed(1)}   ${sfx.toFixed(1)}   ${left.toFixed(5)}   ${right.toFixed(5)}   ${real.toFixed(5)}  ${ok ? '✓' : '✗'}`,
    );
  });
  document.getElementById('result')!.textContent = rows.join('\n');
  return passed;
}

const status = document.getElementById('status')!;
run()
  .then((ok) => {
    status.dataset.pass = String(ok);
    status.textContent = ok ? 'Pegelprüfung bestanden' : 'Abweichung vom Sollwert';
  })
  .catch((error) => {
    status.textContent = String(error);
  });
