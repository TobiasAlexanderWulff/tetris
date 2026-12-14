import { test, expect, type Page } from '@playwright/test';
import { playToEnd } from './round';

/** Check both rails as well as the board, since hiding just the cells still reveals Hold and Next. */
async function concealed(page: Page) {
  for (const selector of ['.game-layout__board', '.hold-box', '.next-queue', '.hud-panel']) {
    await expect(page.locator(selector)).toBeHidden();
  }
}

/** Capture real Web Audio nodes without exposing controls or state in the release build. */
function observeMusic() {
  const original = AudioBufferSourceNode.prototype.start;
  const starts: number[] = [];
  AudioBufferSourceNode.prototype.start = function (...args) {
    if (this.buffer) {
      starts.push(this.buffer.duration);
      document.body.dataset.starts = JSON.stringify(starts);
    }
    return original.apply(this, args);
  };
}

test('plays one continuous theme through a held soft drop, help, pause and a fresh game', async ({
  page,
}) => {
  await page.addInitScript(observeMusic);
  await page.goto('/');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('button', { name: 'Settings' })).toBeFocused();
  await expect(page.locator('body')).toHaveAttribute('data-starts', /7\.5/);
  await page.keyboard.press('Home');
  await page.keyboard.press('Enter');
  await expect(page.locator('.game-layout__canvas')).toBeFocused();
  await page.keyboard.down('ArrowDown');
  await expect(page.locator('.hud-score strong')).not.toHaveText('0');
  await page.keyboard.press('Escape');
  await page.keyboard.up('ArrowDown');
  await concealed(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('tab', { name: 'Basics' })).toBeFocused();
  await concealed(page);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tabpanel', { name: 'Keys' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('open-help')).toBeFocused();
  await page.keyboard.press('Escape');
  const score = page.locator('.hud-score strong');
  const settled = await score.innerText();
  // An unreleased soft drop would score a cell in a fraction of this interval.
  await page.waitForTimeout(330);
  await expect(score).toHaveText(settled);
  await playToEnd(page);
  await concealed(page);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('.standings tbody tr')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Start game')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(score).toHaveText('0');
  const starts: number[] = JSON.parse((await page.locator('body').getAttribute('data-starts'))!);
  expect(starts.filter((d) => d === 15 || d === 7.5)).toHaveLength(4);
  expect(starts.filter((d) => d > 1.41 && d < 1.46)).toHaveLength(1);
  expect(await page.pageErrors()).toEqual([]);
});

test('a mouse resting on Help selects it, then a single click opens the guide', async ({
  page,
}) => {
  await page.goto('/');
  const help = page.getByRole('button', { name: 'Help' });
  await help.hover();
  await expect(help).toBeFocused();
  await help.click();
  await expect(page.getByRole('tab', { name: 'Basics' })).toBeFocused();
  await page.getByLabel('close-help').click();
  await expect(help).toBeFocused();
  await page.getByLabel('Start game').click();
  await page.getByLabel('Pause game').click();
  await page.getByLabel('restart').click();
  await concealed(page);
  await expect(page.getByText('Cancel')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('restart')).toBeFocused();
  await page.getByLabel('open-settings').click();
  await page.getByRole('tab', { name: 'Scores' }).click();
  await page.getByLabel('import-highscores').click();
  await concealed(page);
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('import-highscores')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByLabel('open-settings')).toBeFocused();
  await page.getByLabel('resume', { exact: true }).click();
  await expect(page.locator('.game-layout__canvas')).toBeFocused();
});

for (const [width, height] of [
  [390, 844],
  [568, 320],
] as const) {
  test.describe('Touch ' + width, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true });
    test('each tap has one effect and the final score fits the card', async ({ page }) => {
      await page.addInitScript(observeMusic);
      await page.goto('/');
      await page.getByLabel('Start game').tap();
      await expect(page.locator('body')).toHaveAttribute('data-starts', /7\.5/);
      await expect(page.locator('.hud-score strong')).toHaveText('0');
      await page.getByLabel('Pause game').tap();
      await page.getByLabel('open-help').tap();
      await concealed(page);
      // Separate a deliberate tab change from the confirmation sound's 75 ms debounce.
      await page.waitForTimeout(100);
      const before: number[] = JSON.parse(
        (await page.locator('body').getAttribute('data-starts'))!,
      );
      expect(before.filter((d) => d > 0.106 && d < 0.109)).toHaveLength(0);
      await page.getByRole('tab', { name: 'Touch' }).tap();
      await expect(page.getByRole('tabpanel', { name: 'Touch' })).toBeVisible();
      await page.getByLabel('close-help').tap();
      await page.getByLabel('resume', { exact: true }).tap();
      await playToEnd(page, 'touch');
      const fit = await page.locator('.result-screen').evaluate((el) => {
        const panel = el.getBoundingClientRect();
        const points = el.querySelector('.tally strong')!.getBoundingClientRect();
        const buttons = Array.from(el.querySelectorAll('button'), (b) => b.getBoundingClientRect());
        return (
          points.left >= panel.left &&
          points.right <= panel.right &&
          buttons.every(
            (b) =>
              b.height >= 43.9 &&
              b.right <= panel.right + 1 &&
              b.bottom <= panel.bottom + 1 &&
              (b.top >= points.bottom || b.left >= points.right),
          )
        );
      });
      expect(fit).toBe(true);
      await page.getByText('Highscores', { exact: true }).tap();
      await expect(page.locator('.standings tbody tr')).toHaveCount(1);
      await page.getByRole('button', { name: 'Back' }).tap();
      await page.getByText('Play Again').tap();
      await expect(page.locator('.hud-score strong')).toHaveText('0');
      await expect(page.locator('.game-layout__canvas')).toBeFocused();
      const starts: number[] = JSON.parse(
        (await page.locator('body').getAttribute('data-starts'))!,
      );
      expect(starts.filter((d) => d > 0.34 && d < 0.35)).toHaveLength(2);
      expect(starts.filter((d) => d > 0.106 && d < 0.109)).toHaveLength(1);
      expect(await page.pageErrors()).toEqual([]);
    });
  });
}
