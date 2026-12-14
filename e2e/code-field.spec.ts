// Typing, pasting and correcting a one-time code with real input events (CodeField.md). The rules are unit tested;
// this shows that the browser agrees: what it inserts, where the caret is, and that a filled-in code counts.
import { expect, test, type Page } from '@playwright/test';

const field = (page: Page) => page.getByRole('textbox', { name: 'Code from the app' });
const caret = (page: Page) =>
  field(page).evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd]);

test.beforeEach(async ({ page }) => {
  await page.goto(
    '/iframe.html?id=components-codefield--playground&viewMode=story&globals=a11y.manual:!true',
  );
  await field(page).click();
});

test('typing lets only digits through and reports the last one', async ({ page }) => {
  await page.keyboard.type('01 2-3x4');
  await expect(field(page)).toHaveValue('01234');
  await expect(page.locator('#completed')).toBeEmpty();
  await page.keyboard.type('56');
  await expect(field(page)).toHaveValue('012345');
  await expect(page.locator('#value')).toHaveText('012345');
  await expect(page.locator('#completed')).toHaveText('012345');
});

test('a code with a space is pasted whole', async ({ page }) => {
  await page.keyboard.insertText('123 456');
  await expect(field(page)).toHaveValue('123456');
  await expect(page.locator('#completed')).toHaveText('123456');
});

test('the caret stays where the user corrects', async ({ page }) => {
  await page.keyboard.type('1256');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.type('x3');
  await expect(field(page)).toHaveValue('12356');
  expect(await caret(page)).toEqual([3, 3]);
  await page.keyboard.type(' 4');
  await expect(field(page)).toHaveValue('123456');
  expect(await caret(page)).toEqual([4, 4]);
});

test('a code the browser fills in counts', async ({ page }) => {
  await field(page).fill('654321');
  await expect(page.locator('#completed')).toHaveText('654321');
});

test('the spaced digits do not make the field wider than a phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto(
    '/iframe.html?id=components-codefield--narrow-and-large-text&viewMode=story&globals=a11y.manual:!true',
  );
  const fields = page.locator('.pn-field');
  await fields.first().waitFor();
  const overflow = await fields.evaluateAll((all) =>
    all.map((field) => {
      const input = field.querySelector('input')!;
      return [field.getBoundingClientRect().width, input.scrollWidth > input.clientWidth];
    }),
  );
  expect(overflow).toEqual([
    [288, false],
    [288, false],
  ]);
});
