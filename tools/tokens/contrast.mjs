// WCAG 2.2 contrast checks for the colour tokens in tokens.json, driven by tokens.contrast.json.

const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex) {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast ratio of two opaque `#rrggbb` colours (1 to 21). */
export function contrastRatio(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Value of a colour token in a theme, following `{token}` references. */
export function resolveColor(tokens, name, theme) {
  const byName = new Map(tokens.color.tokens.map((token) => [token.name, token]));
  const seen = new Set();
  let current = name;
  for (;;) {
    const token = byName.get(current);
    if (!token) throw new Error(`Unknown colour token "${current}"`);
    if (seen.has(current)) throw new Error(`Circular reference at "${current}"`);
    seen.add(current);
    const raw = token.value[theme];
    const ref = /^\{(.+)\}$/.exec(raw);
    if (ref?.[1]) {
      current = ref[1];
      continue;
    }
    if (!HEX.test(raw)) throw new Error(`"${name}" is not an opaque #rrggbb colour: ${raw}`);
    return raw;
  }
}

/** All pairs below their minimum, for every theme in tokens.json. */
export function checkContrast(tokens, { pairs }) {
  const failures = [];
  for (const { id: theme } of tokens.color.themes) {
    for (const pair of pairs) {
      for (const foreground of pair.foreground) {
        for (const background of pair.background) {
          const ratio = contrastRatio(
            resolveColor(tokens, foreground, theme),
            resolveColor(tokens, background, theme),
          );
          if (ratio < pair.min)
            failures.push({ theme, foreground, background, ratio, min: pair.min });
        }
      }
    }
  }
  return failures;
}
