import { expect, test, type Page } from '@playwright/test';
import { playToEnd } from './round';

const key = 'tetris.v1.highscores.marathon';

/** A full table with a tie broken by historic duration and two more saved runs. */
const history = Array.from({ length: 12 }, (_, i) => ({
  mode: 'marathon',
  score: i < 2 ? 99231 : 87000 - i * 5100,
  lines: 132 - i * 10,
  level: 13 - i,
  durationMs: 740034 + i * 9134,
  id: 'previous-' + i,
  timestamp: 1734300000123 - i * 1000000,
  version: 1,
}));

/** Set up an isolated profile without using the host clipboard or reinserting data on reload. */
async function openProfile(page: Page) {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/');
  await page.evaluate(([name, value]) => localStorage.setItem(name, value), [
    key,
    JSON.stringify(history),
  ] as const);
  await page.reload();
  await expect(page.getByLabel('Start game')).toBeFocused();
}

/** Fetch the untouched serialized value so a cancelled import cannot silently reorder results. */
function stored(page: Page) {
  return page.evaluate((name) => localStorage.getItem(name), key);
}

/** Reach the import review through the same controls used for a real backup. */
async function preview(page: Page, data: string) {
  await page.getByLabel('import-highscores').click();
  await page.getByLabel('Paste highscores JSON').fill(data);
  await page.getByRole('button', { name: 'Preview' }).click();
}

test('preserves historical times through export, cancellation, merge and confirmed restore', async ({
  page,
}) => {
  await openProfile(page);
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('tab', { name: 'Scores' }).click();
  const original = JSON.stringify(history);
  await page.getByLabel('export-highscores').click();
  const backup = await page.getByLabel('Highscores JSON').inputValue();
  expect(JSON.parse(backup).modes.marathon).toEqual(history);
  await page.getByRole('button', { name: 'Done' }).click();
  await preview(page, '{');
  await expect(page.getByRole('alert')).toContainText('Invalid JSON');
  await page.keyboard.press('Escape');
  expect(await stored(page)).toBe(original);

  const first = { ...history[0], score: 110000, id: 'additional' };
  const incoming = JSON.stringify({ modes: { marathon: [first, history[0]] } });
  await preview(page, incoming);
  await page.getByRole('button', { name: 'Replace…' }).click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  expect(await stored(page)).toBe(original);

  await preview(page, incoming);
  await page.getByRole('button', { name: 'Merge' }).click();
  await expect(page.getByText('Highscores merged.')).toBeVisible();
  expect(JSON.parse((await stored(page))!)).toEqual([first, ...history]);
  await preview(page, backup);
  await page.getByRole('button', { name: 'Replace…' }).click();
  await page.getByRole('button', { name: 'Confirm replacement' }).click();
  await expect(page.getByText('Selected lists replaced.')).toBeVisible();
  await page.reload();
  expect(JSON.parse((await stored(page))!)).toEqual(history);
  await expect(page.locator('.hud-best strong')).toHaveText('99231');
});

test('shows rank 13 and all ten leaders above Back in a short landscape window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 568, height: 320 });
  await openProfile(page);
  await page.getByLabel('Start game').click();
  const result = await playToEnd(page);
  await result.getByText('Highscores').click();
  const list = page.locator('.standings');
  const rows = list.locator('tbody tr');
  await expect(rows).toHaveCount(10);
  await expect(rows.first().locator('td')).toHaveText(['1', '99231', '132', '12:20']);
  await expect(rows.nth(1).locator('td')).toHaveText(['2', '99231', '122', '12:29']);
  await expect(list.getByText('Your rank #13')).toBeVisible();
  const inside = await list.evaluate((area) => {
    const bounds = area.getBoundingClientRect();
    return Array.from(area.querySelectorAll('tr, span, p')).every((item) => {
      const box = item.getBoundingClientRect();
      return box.bottom <= bounds.bottom + 1 && box.top >= bounds.top - 1;
    });
  });
  expect(inside).toBe(true);
  expect(JSON.parse((await stored(page))!).slice(0, 12)).toEqual(history);
});
