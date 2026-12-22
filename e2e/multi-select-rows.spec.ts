// Long options of a MultiSelect wrap, and the list scrolls instead of squeezing its rows. Heights and line breaks need a
// real browser; the look with short options is in the screenshots of the same story.
import { expect, test } from '@playwright/test';

const LONG =
  'Joint savings account for the renovation of the house, opened together with the grandparents';

test('rows of long options keep their height when the list scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(
    '/iframe.html?id=components-multiselect--overview&viewMode=story&globals=a11y.manual:!true',
  );
  const list = page.locator('.pn-multi-list');
  await list.waitFor();
  await page.evaluate(() => document.fonts.ready);

  const rows = await list.evaluate((element: HTMLElement, text: string) => {
    const all = [...element.querySelectorAll<HTMLElement>('.pn-multi-row')];
    for (const row of all) {
      const words = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
      while (words.nextNode()) {
        if (words.currentNode.textContent?.trim()) words.currentNode.textContent = text;
      }
    }
    return all.map((row) => {
      const option = row.querySelector<HTMLElement>('.pn-check')!;
      const label = option.querySelector<HTMLElement>('.pn-check-label')!;
      return { room: option.offsetHeight, needed: label.offsetHeight };
    });
  }, LONG);

  expect(await list.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  expect(rows.length).toBeGreaterThan(3);
  for (const { room, needed } of rows) expect(room).toBeGreaterThanOrEqual(needed);
});
