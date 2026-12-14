import { test, expect, type Page, type Locator } from '@playwright/test';
import { checkBoard, layouts } from './board';
import { backgrounds } from '../src/state/background';
import { returnKey } from '../src/state/returnPreferences';

/** Compare exact rendered pixels, including the sample's board, Hold and queue. */
async function pixels(canvas: Locator) {
  return canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
}

/** Open the real picker while retaining the settings page underneath it. */
async function gallery(page: Page) {
  await page.getByRole('tab', { name: 'Display' }).click();
  await page.locator('.place-toggle').click();
  await expect(page.getByRole('dialog', { name: 'Background' })).toBeVisible();
  await expect(page.locator('.game-layout__canvas')).toBeHidden();
  await expect(page.locator('.hold-box')).toBeHidden();
}

/** An older profile with independent scores, gesture dismissal and remapped controls. */
function previousProfile() {
  if (!localStorage.getItem('tetris:settings:v1')) {
    localStorage.setItem(
      'tetris:settings:v1',
      JSON.stringify({
        animations: false,
        das: 235,
        bindings: [
          { code: 'KeyW', action: 'RotateCW' },
          { code: 'Space', action: 'HardDrop' },
          { code: 'ShiftLeft', action: 'Hold' },
        ],
        audio: { master: 0.41, music: 0.59, sfx: 0.52, muted: false },
      }),
    );
    localStorage.setItem('tetris:touch-onboarding:v1', 'dismissed');
    localStorage.setItem(
      'tetris.v1.highscores.marathon',
      JSON.stringify([
        {
          mode: 'marathon',
          score: 1732,
          lines: 6,
          level: 0,
          durationMs: 12034,
          version: 1,
          id: 'prior',
          timestamp: 1000,
        },
      ]),
    );
  }
  const start = AudioBufferSourceNode.prototype.start;
  let count = 0;
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (this.loop) document.body.dataset.loops = String(++count);
    return start.apply(this, args);
  };
}

test('retains the old profile, preview, running board and musical clock on a paused change', async ({
  page,
}) => {
  await page.addInitScript(previousProfile);
  await page.goto('/');
  const settings = page.locator('.place-toggle');
  const game = page.locator('.game-layout');
  const sample = page.locator('.landscape canvas');
  await expect(game).toHaveAttribute('data-place', 'roof');
  await page.getByRole('button', { name: 'Settings' }).click();
  await gallery(page);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Fensterplatz' })).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Dachkonzert' })).toHaveAttribute(
    'aria-current',
    'true',
  );
  await page.evaluate(() => document.fonts.ready);
  const preview = await pixels(sample);
  await page.keyboard.press('Escape');
  await expect(settings).toBeFocused();
  await expect(game).toHaveAttribute('data-place', 'roof');
  await page.keyboard.press('Escape');
  await page.getByLabel('Start game').click();
  await expect(page.locator('body')).toHaveAttribute('data-loops', '4');
  await page.keyboard.press('Space');
  await expect(page.locator('.hud-score strong')).not.toHaveText('0');
  await page.keyboard.press('ShiftLeft');
  await expect(page.getByText('Locked')).toBeVisible();
  await page.keyboard.press('Escape');
  const board = page.locator('.game-layout__canvas');
  const state = await pixels(board);
  const score = await page.locator('.hud-score strong').textContent();
  const stored = await page.evaluate(() => ({ ...localStorage }));
  await page.getByLabel('open-settings').click();
  await gallery(page);
  await page.keyboard.press('ArrowDown');
  await expect.poll(() => pixels(sample)).toBe(preview);
  await page.keyboard.press('Enter');
  await expect(settings).toBeFocused();
  await expect(game).toHaveAttribute('data-place', 'cabin');
  await expect(board).toBeHidden();
  expect(await pixels(board)).toBe(state);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await expect(board).toBeFocused();
  await expect(page.getByText('Locked')).toBeVisible();
  await expect(page.locator('.hud-score strong')).toHaveText(score!);
  await expect(page.locator('body')).toHaveAttribute('data-loops', '4');
  await page.reload();
  await expect(game).toHaveAttribute('data-place', 'cabin');
  const key = 'tetris:settings:v1';
  const after = await page.evaluate(() => ({ ...localStorage }));
  expect(JSON.parse(after[key]!)).toEqual({ ...JSON.parse(stored[key]!), background: 'cabin' });
  expect(JSON.parse(after[returnKey]!)).toEqual({ background: 'cabin', pieceMotifs: true });
  expect({ ...after, [key]: stored[key], [returnKey]: stored[returnKey] }).toEqual(stored);
  await expect(page.locator('.hud-best strong')).toHaveText('1732');
  expect(await page.pageErrors()).toEqual([]);
});

test('allows an in-memory selection when storage access is denied', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Denied', 'SecurityError');
      },
    }),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Settings' }).click();
  await gallery(page);
  await page.keyboard.press('End');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByRole('status')).toContainText('until you reload');
  await page.getByRole('button', { name: 'OK' }).click();
  await page.keyboard.press('Escape');
  await page.getByLabel('Start game').click();
  await expect(page.locator('.game-layout')).toHaveAttribute('data-place', 'minimal');
  await page.getByLabel('Pause game').click();
  await page.getByLabel('restart').click();
  await page.getByText('Confirm restart').click();
  await expect(page.locator('.game-layout')).toHaveAttribute('data-place', 'minimal');
  expect(await page.pageErrors()).toEqual([]);
});

test.describe('Gallery touch', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });
  test('keeps the first tap after a swipe and honours system motion changes', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Settings' }).tap();
    await page.getByRole('tab', { name: 'Display' }).tap();
    await page.locator('.place-toggle').tap();
    const preview = page.locator('.landscape canvas');
    const rect = (await preview.boundingBox())!;
    const x = rect.x + rect.width * 0.7,
      y = rect.y + rect.height * 0.5;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: x - 108, y }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.getByRole('radio', { name: 'Fensterplatz' })).toBeChecked();
    await page.getByRole('radio', { name: 'Minimal' }).tap();
    await expect(page.getByRole('radio', { name: 'Minimal' })).toBeChecked();
    await page.getByRole('radio', { name: 'Fensterplatz' }).tap();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForTimeout(100);
    const still = await pixels(preview);
    await page.waitForTimeout(180);
    expect(await pixels(preview)).toBe(still);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await expect.poll(async () => (await pixels(preview)) !== still).toBe(true);
    await page.getByRole('button', { name: 'Apply' }).tap();
    await expect(page.locator('.place-toggle')).toBeFocused();
    await expect(page.locator('.game-layout')).toHaveAttribute('data-place', 'cabin');
    expect(await page.pageErrors()).toEqual([]);
  });
});

test.describe('Sharp and still', () => {
  test.use({ deviceScaleFactor: 2, hasTouch: true, reducedMotion: 'reduce' });
  for (const background of backgrounds) {
    test(
      background + ' fits all layouts, respects colour and hides in high contrast',
      async ({ page }) => {
        await page.addInitScript(
          (place) =>
            localStorage.setItem(
              'tetris:settings:v1',
              JSON.stringify({ background: place, animations: true, theme: 'color-blind' }),
            ),
          background,
        );
        await page.goto('/');
        await page.getByLabel('Start game').tap();
        await page.keyboard.press('Space');
        await expect(page.locator('.hud-score strong')).not.toHaveText('0');
        await page.keyboard.press('ShiftLeft');
        await expect(page.getByText('Locked')).toBeVisible();
        const scene = page.locator('.game-layout__scenery');
        for (const { width, height, cell } of layouts.filter(
          (item) => item.touch || item.width === 1366,
        )) {
          await page.setViewportSize({ width, height });
          await expect(page.locator('.game-layout__canvas')).toHaveJSProperty('width', cell * 20);
          await checkBoard(page, cell);
          await expect(scene).toHaveJSProperty('width', Math.round((width * 360) / height));
          const still = await pixels(scene);
          await page.waitForTimeout(95);
          expect(await pixels(scene)).toBe(still);
        }
        await page.getByLabel('Pause game').tap();
        await page.getByLabel('open-settings').tap();
        await page.getByRole('tab', { name: 'Display' }).tap();
        await page.locator('#theme').selectOption('high-contrast');
        await expect(scene).toBeHidden();
        await page.locator('.place-toggle').tap();
        await expect(page.locator('.folio canvas')).toHaveCount(0);
        await expect(page.locator('.places [aria-current]')).toHaveAttribute(
          'data-place-id',
          background,
        );
        await page.getByRole('button', { name: 'Back', exact: true }).tap();
        await page.getByLabel('close-settings').tap();
        await page.getByLabel('resume', { exact: true }).tap();
        await checkBoard(page, 15);
        expect(await page.pageErrors()).toEqual([]);
      },
    );
  }
});
