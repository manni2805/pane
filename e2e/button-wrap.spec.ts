// Long labels of `block` buttons wrap to at most two lines (Button.md). Heights and line breaks need a real browser;
// the look is in the screenshots of the same story.
import { expect, test, type Page } from '@playwright/test';

test.use({ viewport: { width: 320, height: 900 } });
test.beforeEach(async ({ page }) => {
  await page.goto(
    '/iframe.html?id=components-button--long-labels&viewMode=story&globals=a11y.manual:!true',
  );
  await page.locator('.pn-btn').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
});

/** Height of the button, lines of its label, and whether “…” cuts the label. */
const look = (page: Page, text: string, nth = 0) =>
  page
    .getByRole('button', { name: text })
    .nth(nth)
    .evaluate((button: HTMLElement) => {
      const label = button.querySelector<HTMLElement>('.pn-btn-label')!;
      return {
        height: button.offsetHeight,
        lines: label.offsetHeight / parseFloat(getComputedStyle(label).lineHeight),
        cut: label.scrollHeight > label.clientHeight || label.scrollWidth > label.clientWidth,
      };
    });

const another = 'Set up another authenticator app';

test('a label that fits keeps the height of the control', async ({ page }) => {
  expect(await look(page, 'Save the recovery codes')).toEqual({ height: 44, lines: 1, cut: false });
  // Also with large text: 33px of line height in 44px.
  expect(await look(page, 'Save the codes')).toEqual({ height: 44, lines: 1, cut: false });
});

test('a label that does not fit takes a second line and the button grows', async ({ page }) => {
  expect(await look(page, another)).toEqual({ height: 60, lines: 2, cut: false });
  expect(await look(page, 'Zwei-Faktor-Anmeldung einrichten')).toEqual({
    height: 60,
    lines: 2,
    cut: false,
  });
});

test('also next to an icon, a trailing icon or the spinner', async ({ page }) => {
  expect(await look(page, another, 1)).toMatchObject({ lines: 2, cut: false });
  expect(await look(page, 'Choose another way to confirm it is you')).toMatchObject({
    lines: 2,
    cut: false,
  });
  expect(await look(page, another, 2)).toMatchObject({ lines: 2, cut: false });
});

test('what does not fit on two lines is cut', async ({ page }) => {
  expect(await look(page, 'Download all recovery codes')).toMatchObject({ lines: 2, cut: true });
});

test('a word breaks only when it is longer than the line', async ({ page }) => {
  expect(await look(page, 'Donaudampfschifffahrtsgesellschaft')).toMatchObject({
    lines: 2,
    cut: false,
  });
});

test('a button without block stays on one line', async ({ page }) => {
  expect(await look(page, 'Choose another way to confirm it is you', 1)).toEqual({
    height: 44,
    lines: 1,
    cut: true,
  });
});

test('two lines are about equally long and centred', async ({ page }) => {
  const lines = await page
    .getByRole('button', { name: another })
    .first()
    .evaluate((button) => {
      const box = button.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(button.querySelector('.pn-btn-label')!);
      return Array.from(range.getClientRects(), (line) => ({
        width: line.width,
        offCentre: Math.abs(line.left - box.left - (box.right - line.right)),
      })).filter((line) => line.width > 0);
    });
  expect(lines).toHaveLength(2);
  for (const line of lines) expect(line.offCentre).toBeLessThan(6);
  const [first, second] = lines.map((line) => line.width) as [number, number];
  expect(Math.min(first, second) / Math.max(first, second)).toBeGreaterThan(0.6);
});
