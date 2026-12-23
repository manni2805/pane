// Dragging rows with real pointer events and a real layout (SortableList.md): jsdom has neither. The rules are unit
// tested; this shows that rows land where they are dropped, that a sheet scrolls and stays where it is, and that
// touch reaches the handle and not the page.
import { expect, test, type Locator, type Page } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 } });

async function open(page: Page, story: string, globals = ''): Promise<void> {
  await page.goto(
    `/iframe.html?id=components-sortablelist--${story}&viewMode=story&globals=lang:en;a11y.manual:!true${globals}`,
  );
  await handle(page, 'Key figures').waitFor();
  await page.evaluate(() => document.fonts.ready);
  await still(page);
}

/** The sheet flies in and rows spring; positions count only when they stand still. */
const still = (page: Page) =>
  page.evaluate(() =>
    Promise.all(document.getAnimations().map((motion) => motion.finished.catch(() => null))),
  );
const handle = (page: Page, title: string) =>
  page.getByRole('button', { name: `Move ${title}`, exact: true });
const titles = (page: Page) => page.locator('.pn-sort .pn-row-title').allTextContents();
const lifted = (page: Page) => page.locator('.pn-sort-lifted');

async function centre(target: Locator): Promise<{ x: number; y: number }> {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Picks the row up and holds it over another one. */
async function hold(page: Page, title: string, over: string): Promise<void> {
  const from = await centre(handle(page, title));
  const to = await centre(handle(page, over));
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 8 });
}

const START = ['Key figures', 'Goals coming due', 'Recent transactions', 'Accounts', 'Budgets'];

for (const story of ['playground', 'in-sheet']) {
  test.describe(story, () => {
    test('a row lands where it is dropped', async ({ page }) => {
      await open(page, story);
      const sheet = page.locator('.pn-sheet');
      const before = story === 'in-sheet' ? await sheet.boundingBox() : null;
      await hold(page, 'Key figures', 'Recent transactions');
      await expect(lifted(page)).toContainText('Key figures');
      if (before) expect(await sheet.boundingBox()).toEqual(before);
      await page.mouse.up();
      await expect(lifted(page)).toHaveCount(0);
      expect(await titles(page)).toEqual([
        'Goals coming due',
        'Recent transactions',
        'Key figures',
        'Accounts',
        'Budgets',
      ]);
      await expect(page.locator('.pn-sort-status')).toHaveText('Key figures, position 3 of 5');
      // The click after the release does not open the menu.
      await expect(page.getByRole('menu')).toHaveCount(0);
      await still(page);
      const y = await page
        .locator('.pn-sort-item')
        .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().top));
      expect(y).toEqual([...y].sort((a, b) => a - b));
    });

    test('Escape puts the row back and leaves the sheet open', async ({ page }) => {
      await open(page, story);
      await hold(page, 'Budgets', 'Key figures');
      await page.keyboard.press('Escape');
      await expect(lifted(page)).toHaveCount(0);
      await page.mouse.up();
      expect(await titles(page)).toEqual(START);
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect(handle(page, 'Budgets')).toBeVisible();
    });

    test('the keyboard moves the row and the focus goes with it', async ({ page }) => {
      await open(page, story);
      await handle(page, 'Accounts').focus();
      const steps = [
        ['ArrowUp', 2],
        ['ArrowUp', 1],
        ['End', 4],
        ['Home', 0],
      ] as const;
      for (const [key, place] of steps) {
        await page.keyboard.press(key);
        // The app renders its answer with the next frame; until then the list takes no further key.
        await expect.poll(async () => (await titles(page)).indexOf('Accounts')).toBe(place);
        await expect(handle(page, 'Accounts')).toBeFocused();
      }
    });

    test('a tap opens the menu, which moves the row without dragging', async ({ page }) => {
      await open(page, story);
      await handle(page, 'Goals coming due').click();
      await page.getByRole('menuitem', { name: 'Move to the bottom' }).click();
      await expect(page.getByRole('menu')).toHaveCount(0);
      await expect.poll(async () => (await titles(page)).at(-1)).toBe('Goals coming due');
      await expect(handle(page, 'Goals coming due')).toBeFocused();
    });
  });
}

test('a long list scrolls in the sheet while a row is held at the edge', async ({ page }) => {
  await open(page, 'long-in-sheet');
  const sheet = page.locator('.pn-sheet');
  const { x, y } = await centre(handle(page, 'Key figures'));
  const actions = (await page.locator('.pn-sheet-actions:has(button)').boundingBox())!;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, actions.y - 5, { steps: 8 });
  const end = () => sheet.evaluate((s) => Math.ceil(s.scrollTop + s.clientHeight - s.scrollHeight));
  const row = async () => (await lifted(page).boundingBox())!;
  await expect.poll(() => sheet.evaluate((s) => s.scrollTop)).toBeGreaterThan(100);
  const held = await row();
  expect(held.y).toBeLessThan(actions.y);
  expect(held.y + held.height).toBeGreaterThan(actions.y - 60);
  // On to the last row, which stops above the buttons.
  await expect(page.locator('.pn-sort-item').last()).toHaveCSS('translate', /-\d+(\.\d+)?px/, {
    timeout: 15_000,
  });
  await page.mouse.up();
  // The app renders its answer with the next frame.
  await expect.poll(async () => (await titles(page)).at(-1)).toBe('Key figures');
  expect(await end()).toBeLessThanOrEqual(0);
});

test('the keyboard keeps the moved row above the buttons of the sheet', async ({ page }) => {
  await open(page, 'long-in-sheet');
  await handle(page, 'Key figures').focus();
  await page.keyboard.press('End');
  await expect(handle(page, 'Key figures')).toBeFocused();
  await still(page);
  const row = (await handle(page, 'Key figures').boundingBox())!;
  const actions = (await page.locator('.pn-sheet-actions:has(button)').boundingBox())!;
  expect(row.y + row.height).toBeLessThanOrEqual(actions.y + 1);
});

test('reduced motion: the other rows change places without sliding', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, 'playground');
  await hold(page, 'Key figures', 'Goals coming due');
  const sliding = () =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => (a as CSSTransition).transitionProperty === 'translate').length,
    );
  expect(await sliding()).toBe(0);
  await page.mouse.up();
  expect(await sliding()).toBe(0);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true });

  /** A finger that goes down on the target and moves up or down by so many pixels. */
  async function swipe(page: Page, target: Locator, distance: number): Promise<void> {
    const session = await page.context().newCDPSession(page);
    const { x, y } = await centre(target);
    const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', at?: number) =>
      session.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: at === undefined ? [] : [{ x, y: at }],
      });
    await send('touchStart', y);
    for (let i = 1; i <= 10; i++) await send('touchMove', y + (distance * i) / 10);
    await send('touchEnd');
  }

  test('the handle drags the row, the rest of the row scrolls', async ({ page }) => {
    await open(page, 'long-in-sheet');
    const sheet = page.locator('.pn-sheet');
    const scrolled = () => sheet.evaluate((s) => s.scrollTop);
    await swipe(page, handle(page, 'Key figures'), 100);
    await expect.poll(async () => (await titles(page)).indexOf('Key figures')).toBe(2);
    expect(await scrolled()).toBe(0);
    const order = await titles(page);
    await swipe(page, page.getByText('Budgets', { exact: true }), -120);
    await expect.poll(scrolled).toBeGreaterThan(50);
    expect(await titles(page)).toEqual(order);
  });
});
