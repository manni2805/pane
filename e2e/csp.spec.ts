// Pane under a strict Content Security Policy: `style-src 'self'`, without 'unsafe-inline' and without a nonce
// (docs/how-to/use-with-a-strict-csp.md, ADR 0013). Every component story is opened with that policy, and no Pane
// component may cause a violation: no <style> element written at runtime and no style attribute.
//
// The stories and Storybook are not held to the policy, and their violations are told apart:
//   - Storybook's iframe.html has inline <style> elements; the policy allows exactly those by their hash. At runtime
//     Storybook adds a <style> for its highlights (#storybook-highlights-…) and an <svg id="storybook-a11y-vision-…">
//     with a style attribute: both carry the storybook- prefix, which Pane never uses.
//   - Many stories bring scaffolding CSS (`styles` in the story). Angular writes it into a <style> element scoped to
//     the story by emulated encapsulation (_ngcontent-…, _nghost-…). Pane components use ViewEncapsulation.None, so
//     a <style> of theirs would carry no such scope.
// Everything else fails the test.
import { expect, test, type Page } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

interface IndexEntry {
  id: string;
  type: 'story' | 'docs';
}

interface Violation {
  directive: string;
  sample: string;
  element: string;
  source: 'storybook' | 'story' | 'unknown';
}

const index = JSON.parse(readFileSync('storybook-static/index.json', 'utf8')) as {
  entries: Record<string, IndexEntry>;
};
// The foundations show tokens and type, not components.
const stories = Object.values(index.entries).filter(
  (entry) => entry.type === 'story' && !entry.id.startsWith('foundations-'),
);

/** The policy of a page: style-src 'self', plus the hashes of the inline styles of Storybook's iframe.html. */
function strictPolicy(html: string): string {
  const hashes = Array.from(html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g), (match) => {
    const digest = createHash('sha256')
      .update(match[1] ?? '')
      .digest('base64');
    return `'sha256-${digest}'`;
  });
  return ["style-src 'self' 'report-sample'", ...hashes].join(' ');
}

async function withStrictPolicy(page: Page): Promise<void> {
  await page.route('**/iframe.html*', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await route.fulfill({
      response,
      body,
      headers: { ...response.headers(), 'content-security-policy': strictPolicy(body) },
    });
  });
  // Registered before the page parses, so the violations of the first render are recorded too.
  await page.addInitScript(() => {
    const violations: Violation[] = [];
    (window as unknown as { __violations: Violation[] }).__violations = violations;
    document.addEventListener(
      'securitypolicyviolation',
      (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const css = target?.localName === 'style' ? (target.textContent ?? '') : '';
        const source =
          target?.id.startsWith('storybook-') || /#storybook-/.test(css)
            ? 'storybook'
            : /\[_ngcontent-|\[_nghost-/.test(css)
              ? 'story'
              : 'unknown';
        violations.push({
          directive: event.effectiveDirective,
          sample: event.sample,
          element: target
            ? `<${target.localName} id="${target.id}" class="${target.getAttribute('class') ?? ''}">`
            : String(event.target),
          source,
        });
      },
      true,
    );
  });
}

async function openStory(page: Page, id: string): Promise<void> {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`/iframe.html?id=${id}&viewMode=story&globals=a11y.manual:!true`);
  await page.locator('#storybook-root > *').first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  // Effects and overlays render after the first frame.
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  );
}

const violations = (page: Page) =>
  page.evaluate(() => (window as unknown as { __violations: Violation[] }).__violations);

test.describe('strict CSP (style-src self)', () => {
  test.beforeEach(({ page }) => withStrictPolicy(page));

  test('the check sees a blocked <style> element and a blocked style attribute', async ({
    page,
  }) => {
    await openStory(page, stories[0]!.id);
    const before = (await violations(page)).length;
    await page.evaluate(() => {
      const style = document.createElement('style');
      style.textContent = '.pn-probe { color: red; }';
      document.head.append(style);
      document.body.setAttribute('style', 'color: red');
    });
    // Storybook may still add its own violations (the a11y vision filter) after `before` was read.
    await expect
      .poll(async () =>
        (await violations(page))
          .slice(before)
          .filter((v) => v.source !== 'storybook')
          .map((v) => v.directive),
      )
      .toEqual(['style-src-elem', 'style-src-attr']);
    expect(await page.evaluate(() => getComputedStyle(document.body).color)).not.toBe(
      'rgb(255, 0, 0)',
    );
  });

  test('the rules of the components come from components.css', async ({ page }) => {
    await openStory(page, 'components-listrow--overview');
    const display = (selector: string) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => getComputedStyle(el).display);
    expect(await display('pn-list-row')).toBe('block');
    expect(await display('pn-icon')).toBe('contents');
  });

  for (const story of stories) {
    test(story.id, async ({ page }) => {
      await openStory(page, story.id);
      const found = await violations(page);
      expect(found.filter((v) => v.source === 'unknown')).toEqual([]);
    });
  }
});
