import { test, expect } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4180' });

/** Observe real buffer starts rather than adding a rehearsal hook to production audio. */
function recordSounds() {
  const prototype = AudioBufferSourceNode.prototype;
  const start = prototype.start;
  const heard: number[] = [];
  prototype.start = function (...args) {
    if (this.buffer) heard.push(this.buffer.duration);
    document.body.dataset.sounds = JSON.stringify(heard);
    return start.apply(this, args);
  };
  const decode = BaseAudioContext.prototype.decodeAudioData;
  let loaded = 0;
  BaseAudioContext.prototype.decodeAudioData = function (...args) {
    const buffer = decode.apply(this, args);
    void buffer.then(() => {
      document.body.dataset.decoded = String(++loaded);
    });
    return buffer;
  };
}

test('plays the theme before a late cue, then rewards the two fours exactly once', async ({
  page,
}) => {
  await page.addInitScript(recordSounds);
  let release!: () => void;
  const loading = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/audio/sfx/eight.flac', async (route) => {
    await loading;
    await route.continue();
  });
  await page.goto('/src/test/combo.html');
  await page.getByLabel('Start game').click();
  const hud = page.locator('.hud-panel strong');
  await expect(hud).toHaveText(['532', '0', '0']);
  try {
    await expect(page.locator('body')).toHaveAttribute('data-sounds', /\b15\b/);
  } finally {
    release();
  }
  await expect(page.locator('body')).toHaveAttribute('data-decoded', '20');
  await page.keyboard.press('Space');
  await expect(hud).toHaveText(['1364', '0', '4']);
  await page.keyboard.press('Space');
  await expect(hud).toHaveText(['2650', '0', '8']);
  await expect(page.locator('.game-rewards span')).toHaveText(['8 Lines', 'Combo ×2']);
  await expect(page.locator('.combo-lights i')).toHaveCount(2);
  const sounds: number[] = JSON.parse((await page.locator('body').getAttribute('data-sounds'))!);
  expect(sounds.filter((d) => d === 15)).toHaveLength(2);
  expect(sounds.filter((d) => d === 1)).toHaveLength(2);
  expect(sounds.filter((d) => d === 35.2)).toHaveLength(1);
  await page.keyboard.press('Enter');
  await expect(hud).toHaveText(['532', '0', '0']);
  await expect(page.locator('.combo-lights i')).toHaveCount(0);
  await expect(page.locator('.hud-best')).toHaveCount(0);
  expect(await page.pageErrors()).toEqual([]);
});

test.describe('Quiet combos', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  test('keeps the four single clears readable in portrait without audio', async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem('tetris:settings:v1', JSON.stringify({ audio: { muted: true } })),
    );
    await page.goto('/src/test/combo.html#singles');
    await page.getByLabel('Start game').tap();
    const hud = page.locator('.hud-panel strong');
    await expect(hud).toHaveText(['416', '0', '0']);
    const cdp = await page.context().newCDPSession(page);
    for (let i = 1; i <= 4; i++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: 195, y: 318 }],
      });
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: 195, y: 430 }],
      });
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await expect(hud.last()).toHaveText(String(i));
      await expect(page.locator('.combo-lights i')).toHaveCount(i === 1 ? 0 : i);
      if (i > 1) await expect(page.locator('.combo-count')).toHaveText('Combo ×' + i);
    }
    expect(await page.pageErrors()).toEqual([]);
  });
});
