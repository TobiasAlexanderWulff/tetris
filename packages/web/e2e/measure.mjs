import { chromium } from '@playwright/test';
import { strict as assert } from 'node:assert';

/** Use fresh local profiles and compare two preview servers in alternating order. */
const ports = process.argv.slice(2).map(Number);
assert(
  ports.length === 2 && ports.every((port) => Number.isInteger(port) && port > 0 && port < 65536),
  'Pass the reference port followed by the candidate port.',
);

/** Observe the first actionable menu, initial gesture and looping music without enabling sound. */
function observe() {
  const metrics = (window.measurement = {});
  document.addEventListener('focusin', (event) => {
    if (event.target.getAttribute('aria-label') === 'Start game') metrics.ready = performance.now();
  });
  document.addEventListener(
    'pointerdown',
    () => {
      metrics.gesture = performance.now();
    },
    { once: true, capture: true },
  );
  const start = AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start = function (...args) {
    const result = start.apply(this, args);
    if (this.loop) metrics.music ??= performance.now() - metrics.gesture;
    return result;
  };
}

/** Measure frame intervals during play. The same keyboard sequence runs on both builds. */
async function sample(browser, port) {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    deviceScaleFactor: 1,
  });
  try {
    await page.addInitScript(observe);
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForFunction(() => window.measurement.ready, null, { timeout: 5000 });
    await page.evaluate(() => document.fonts.ready);
    await page.getByLabel('Start game').click();
    await page.waitForFunction(() => window.measurement.music !== undefined, null, {
      timeout: 5000,
    });
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const frames = (window.measurement.frames = []);
      /** Stop automatically after a short continuous run. */
      function frame(t) {
        frames.push(t);
        if (t - frames[0] < 3000) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    for (const key of [
      'ArrowLeft',
      'ArrowUp',
      'Space',
      'ShiftLeft',
      'ArrowRight',
      'ArrowRight',
      'Space',
      'ArrowLeft',
    ]) {
      await page.waitForTimeout(325);
      await page.keyboard.press(key);
    }
    await page.waitForFunction(
      () => {
        const t = window.measurement.frames;
        return t.at(-1) - t[0] >= 3000;
      },
      null,
      { timeout: 5000 },
    );
    assert(await page.locator('.game-layout__canvas').isVisible());
    assert.deepEqual(await page.pageErrors(), []);
    return await page.evaluate(() => {
      const { ready, music, frames } = window.measurement;
      const audio = performance
        .getEntriesByType('resource')
        .filter((e) => e.name.includes('/audio/'));
      return {
        ready,
        music,
        tracks: audio.length,
        audioBytes: audio.reduce((n, e) => n + e.decodedBodySize, 0),
        intervals: frames.slice(1).map((t, i) => t - frames[i]),
      };
    });
  } finally {
    await page.close();
  }
}

/** Report medians for startup and the 95th percentile of all sampled frame intervals. */
function summarize(samples) {
  const frames = samples.flatMap((s) => s.intervals).sort((a, b) => a - b);
  const median = (key) =>
    samples.map((s) => s[key]).sort((a, b) => a - b)[Math.floor(samples.length / 2)];
  return {
    menuMs: median('ready'),
    musicMs: median('music'),
    audioFiles: median('tracks'),
    audioBytes: median('audioBytes'),
    frames: frames.length,
    p50: frames[Math.floor(frames.length / 2)],
    p95: frames[Math.ceil(frames.length * 0.95) - 1],
    over25ms: frames.filter((t) => t > 25).length,
    max: frames.at(-1),
  };
}

const browser = await chromium.launch({ args: ['--mute-audio'] });
try {
  const results = [[], []];
  for (let i = 0; i < 5; i++) {
    for (const n of i % 2 ? [1, 0] : [0, 1]) results[n].push(await sample(browser, ports[n]));
  }
  console.log(
    JSON.stringify(
      {
        chromium: browser.version(),
        reference: summarize(results[0]),
        candidate: summarize(results[1]),
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
