import { test, expect, type Page } from '@playwright/test';
import { playToEnd } from './round';

test.use({ baseURL: 'http://127.0.0.1:4180' });

/** Start the real session just before the last command of the short recording. */
async function prepare(page: Page) {
  await page.goto('/src/test/roof.html');
  await page.getByLabel('Start game').click();
  await expect(page.locator('.hud-panel strong')).toHaveText(['2342', '0', '9']);
  await expect(page.locator('.game-layout__canvas')).toBeFocused();
}

/** Count lit orange cells at the top after moving the new L one column to the left. */
async function orangeColumns(page: Page) {
  return page.locator('.game-layout__canvas').evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext('2d')!;
    const columns = [];
    for (let i = 0; i < 10; i++) {
      const rgb = ctx.getImageData(((i + 0.5) * canvas.width) / 10, canvas.height / 40, 1, 1).data;
      if (rgb[0]! > 225 && rgb[1]! > 110 && rgb[2]! < 90) columns.push(i);
    }
    return columns;
  });
}

test('plays through the tenth row and excludes the rehearsal from highscores', async ({ page }) => {
  await prepare(page);
  await page.keyboard.press('Space');
  await expect(page.locator('.hud-panel strong')).toHaveText(['2474', '1', '10']);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => orangeColumns(page), { intervals: [50, 100] }).toEqual([2, 3, 4]);
  const gameOver = await playToEnd(page);
  await gameOver.getByText('Play Again').click();
  await expect(page.locator('.hud-panel strong')).toHaveText(['2342', '0', '9']);
  await expect(page.locator('.hud-best')).toHaveCount(0);
  expect(await page.pageErrors()).toEqual([]);
});

test.describe('Quiet portrait play', () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true, reducedMotion: 'reduce' });
  test('accepts a down flick and shows the new level with sound and scenery off', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      localStorage.setItem(
        'tetris:settings:v1',
        JSON.stringify({ theme: 'high-contrast', audio: { muted: true } }),
      ),
    );
    await prepare(page);
    await expect(page.locator('.game-layout__scenery')).toBeHidden();
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 185, y: 305 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: 185, y: 407 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('.hud-panel strong')).toHaveText(['2474', '1', '10']);
    await expect(page.locator('.game-rewards')).toHaveText('Single');
    expect(await page.pageErrors()).toEqual([]);
  });
});
