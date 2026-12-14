// The focused field is never hidden behind the buttons of a sheet (Sheet.md, WCAG 2.2 criterion 2.4.11). The browser
// scrolls a focused field, so this needs a real one: jsdom has no layout.
import { expect, test, type Page } from '@playwright/test';

const variants = [
  { name: '[pnActions]', id: 'components-sheet--long-form-with-actions' },
  { name: 'pn-sheet-actions', id: 'components-sheet--long-form-with-actions-in-content' },
];
const sizes = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 1024, height: 600 }, // the centred window from 840px on
];

async function openForm(page: Page, id: string): Promise<void> {
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=a11y.manual:!true`);
  await page.locator('.pn-layer-in .pn-sheet').waitFor();
  await page.evaluate(() => document.fonts.ready);
  // The sheet flies in; positions count only when it stands still.
  await page
    .locator('.pn-sheet')
    .evaluate((sheet) => Promise.all(sheet.getAnimations().map((motion) => motion.finished)));
}

/** How far the focused control, with its label and hint or error, is cut at the top and at the bottom (0 = visible). */
const hidden = (page: Page) =>
  page.evaluate(async () => {
    // Firefox scrolls to the focus with the next frame.
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const focused = document.activeElement!;
    const sheet = focused.closest('.pn-sheet')!;
    const whole = (focused.closest('pn-text-field') ?? focused).getBoundingClientRect();
    const inActions = !!focused.closest('.pn-sheet-actions');
    const actions = sheet.querySelector('.pn-sheet-actions:has(button)')!.getBoundingClientRect();
    const end = inActions ? window.innerHeight : actions.top;
    return {
      control:
        focused.closest('pn-text-field')?.querySelector('label')?.textContent ??
        focused.textContent!.trim(),
      top: Math.max(0, Math.ceil(sheet.getBoundingClientRect().top - whole.top - 0.5)),
      bottom: Math.max(0, Math.ceil(whole.bottom - end - 0.5)),
    };
  });

/** Presses the key so many times and looks at the focused control each time. */
async function press(page: Page, key: string, times: number) {
  const seen = [];
  for (let i = 0; i < times; i++) {
    await page.keyboard.press(key);
    seen.push(await hidden(page));
  }
  return seen;
}

const visible = (control: string) => ({ control, top: 0, bottom: 0 });

const fields = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `Field ${n}`);
const controls = [...fields, 'Connection', 'Last field', 'Save', 'Cancel'];

for (const { name, id } of variants) {
  for (const viewport of sizes) {
    test.describe(`${name} at ${viewport.width} x ${viewport.height}`, () => {
      test.use({ viewport });
      test.beforeEach(({ page }) => openForm(page, id));

      test('the keyboard keeps every field and button visible, forwards and back', async ({
        page,
      }) => {
        await page.getByRole('button', { name: /^(Close|Schließen)$/ }).focus();
        expect(await press(page, 'Tab', controls.length)).toEqual(controls.map(visible));
        expect(await press(page, 'Shift+Tab', controls.length - 1)).toEqual(
          controls.slice(0, -1).reverse().map(visible),
        );
      });

      test('a script keeps every field visible, wherever the sheet is scrolled to', async ({
        page,
      }) => {
        const inputs = await page.locator('.pn-sheet input').count();
        const end = await page
          .locator('.pn-sheet')
          .evaluate((s) => s.scrollHeight - s.clientHeight);
        const cut = [];
        for (let i = 0; i < inputs; i++) {
          for (const from of [0, end / 4, end / 2, (end * 3) / 4, end]) {
            await page.evaluate(
              ([i, from]) => {
                (document.activeElement as HTMLElement).blur();
                const sheet = document.querySelector('.pn-sheet')!;
                sheet.scrollTop = from;
                sheet.querySelectorAll('input')[i]!.focus();
              },
              [i, from] as const,
            );
            const result = await hidden(page);
            if (result.top || result.bottom) cut.push({ from, ...result });
          }
        }
        expect(cut).toEqual([]);
      });

      test('a field stays visible when a line appears above the buttons', async ({ page }) => {
        const inputs = page.locator('.pn-sheet input');
        await inputs.nth(4).focus();
        // Scroll the field to just above the buttons, where the new line would cover it.
        await page.locator('.pn-sheet').evaluate((sheet) => {
          const field = document.activeElement!.closest('pn-text-field')!.getBoundingClientRect();
          const actions = sheet
            .querySelector('.pn-sheet-actions:has(button)')!
            .getBoundingClientRect();
          sheet.scrollTop += field.bottom - actions.top;
        });
        expect(await hidden(page)).toEqual(visible('Field 5'));
        const bar = page.locator('.pn-sheet-actions:has(button)');
        const height = () => bar.evaluate((actions: HTMLElement) => actions.offsetHeight);
        const before = await height();
        await page.getByText('Connection').evaluate((button: HTMLElement) => button.click());
        await expect(page.locator('.pn-sheet-offline')).toBeVisible();
        expect(await height()).toBeGreaterThan(before);
        await expect.poll(() => hidden(page)).toEqual(visible('Field 5'));
      });

      test('focusing one of the buttons does not scroll the content', async ({ page }) => {
        const sheet = page.locator('.pn-sheet');
        await page.getByRole('button', { name: 'Cancel' }).evaluate((b: HTMLElement) => b.focus());
        expect(await sheet.evaluate((s) => s.scrollTop)).toBe(0);
      });
    });
  }
}

test('the focus a sheet takes when it opens does not move the page', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(
    '/iframe.html?id=components-sheet--playground&viewMode=story&globals=a11y.manual:!true',
  );
  const open = page.getByRole('button', { name: 'Open', exact: true });
  await open.waitFor();
  const position = () =>
    page.evaluate(() => [
      window.scrollY,
      window.visualViewport!.offsetTop,
      document.querySelector('.pn-layer-in')?.scrollTop ?? 0,
    ]);
  await page.evaluate(() => {
    document.body.style.paddingBlock = '300px 2000px';
    window.scrollTo(0, 200);
  });
  // By keyboard, so that the control focused in the sheet matches :focus-visible while the sheet is still below.
  await open.focus();
  const before = await position();
  await page.keyboard.press('Enter');
  await page.locator('.pn-layer-in .pn-sheet').waitFor();
  expect(
    await page.evaluate(() => document.activeElement!.matches('.pn-sheet :focus-visible')),
  ).toBe(true);
  expect(await position()).toEqual(before);
});
