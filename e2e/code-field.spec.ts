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

/** Copies the text as from another app and pastes it with the keyboard over the given selection. */
async function paste(page: Page, text: string, from: number, to = from): Promise<void> {
  await page.evaluate((text) => {
    const source = document.body.appendChild(document.createElement('textarea'));
    source.value = text;
    source.select();
  }, text);
  await page.keyboard.press('ControlOrMeta+C');
  await page.evaluate(() => document.querySelector('textarea')!.remove());
  await select(page, from, to);
  await page.keyboard.press('ControlOrMeta+V');
}
const select = (page: Page, from: number, to = from) =>
  field(page).evaluate(
    (input: HTMLInputElement, [from, to]) => {
      input.focus();
      input.setSelectionRange(from!, to!);
    },
    [from, to],
  );
async function expectCode(page: Page, code: string, at: number, completed: string): Promise<void> {
  await expect(field(page)).toHaveValue(code);
  expect(await caret(page)).toEqual([at, at]);
  await expect(page.locator('#value')).toHaveText(code);
  await expect(page.locator('#completed')).toHaveText(completed);
}

test('a digit typed into a complete code is refused, a selected one is replaced', async ({
  page,
}) => {
  await page.keyboard.type('123456');
  await select(page, 2);
  await page.keyboard.type('9');
  await expectCode(page, '123456', 2, '123456');
  await select(page, 2, 3);
  await page.keyboard.type('9');
  await expectCode(page, '129456', 3, '129456');
});

test('a pasted complete code replaces everything', async ({ page }) => {
  await page.keyboard.type('1');
  await paste(page, '123 456', 1);
  await expectCode(page, '123456', 6, '123456');
  await paste(page, '654321', 6);
  await expectCode(page, '654321', 6, '654321');
  await paste(page, '111222 3', 2, 4);
  await expectCode(page, '111222', 6, '111222');
});

test('a shorter paste goes in only when it fits', async ({ page }) => {
  await page.keyboard.type('1256');
  await paste(page, '789', 2);
  await expectCode(page, '1256', 2, '');
  await paste(page, '3 4', 2);
  await expect(field(page)).toHaveValue('123456');
  await expect(page.locator('#completed')).toHaveText('123456');
});

test('refusing leaves the undo history alone', async ({ page }) => {
  await page.keyboard.type('12345');
  await paste(page, '99', 5);
  await expectCode(page, '12345', 5, '');
  await page.keyboard.press('ControlOrMeta+Z');
  expect('12345'.startsWith(await field(page).inputValue())).toBe(true);
  expect((await field(page).inputValue()).length).toBeLessThan(5);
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
