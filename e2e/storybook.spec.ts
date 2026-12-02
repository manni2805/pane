// Every story of the static Storybook: axe in light and dark, screenshots in the combinations of
// docs/reference/storybook-plan.md (light/dark × de/en × 390/1440 with the default accent, plus the
// four accents in light/de/390).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

interface IndexEntry {
  id: string;
  type: 'story' | 'docs';
  tags?: string[];
}

const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
  entries: Record<string, IndexEntry>;
};
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.tags?.includes('skip-visual'),
);

interface Combination {
  theme: 'light' | 'dark';
  lang: 'de' | 'en';
  width: 390 | 1440;
  accent: 'petrol' | 'blue' | 'violet' | 'berry';
}

const combinations: Combination[] = [
  ...(['light', 'dark'] as const).flatMap((theme) =>
    (['de', 'en'] as const).flatMap((lang) =>
      ([390, 1440] as const).map((width) => ({ theme, lang, width, accent: 'petrol' as const })),
    ),
  ),
  ...(['blue', 'violet', 'berry'] as const).map((accent) => ({
    theme: 'light' as const,
    lang: 'de' as const,
    width: 390 as const,
    accent,
  })),
];

async function openStory(page: Page, id: string, c: Combination): Promise<void> {
  await page.setViewportSize({ width: c.width, height: 900 });
  const globals = `theme:${c.theme};lang:${c.lang};accent:${c.accent}`;
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=${globals}`);
  await page.locator('#storybook-root > *').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
}

for (const story of stories) {
  test.describe(story.id, () => {
    for (const theme of ['light', 'dark'] as const) {
      test(`axe ${theme}`, async ({ page }) => {
        await openStory(page, story.id, { theme, lang: 'en', width: 1440, accent: 'petrol' });
        const results = await new AxeBuilder({ page })
          .include('#storybook-root')
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      });
    }

    for (const c of combinations) {
      const name = `${story.id}--${c.theme}-${c.lang}-${c.width}-${c.accent}`;
      test(`screenshot ${c.theme} ${c.lang} ${c.width} ${c.accent}`, async ({ page }) => {
        await openStory(page, story.id, c);
        await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
      });
    }
  });
}
