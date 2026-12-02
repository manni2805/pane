// Toolbar globals of the Pane Storybook (docs/reference/storybook-plan.md, Toolbar).
// Each global maps to an attribute on <html> that tokens.css and components.css react to.

export interface PaneGlobals {
  theme: 'system' | 'light' | 'dark';
  accent: 'petrol' | 'blue' | 'violet' | 'berry';
  palette: 'default' | 'soft';
  density: 'regular' | 'auto' | 'compact';
  lang: 'de' | 'en';
  motion: 'full' | 'reduce';
}

export const DEFAULT_GLOBALS: PaneGlobals = {
  theme: 'light',
  accent: 'petrol',
  palette: 'default',
  density: 'regular',
  lang: 'de',
  motion: 'full',
};

/** Sets the attributes of the given globals on the root element. */
export function applyGlobals(
  root: HTMLElement,
  globals: Partial<PaneGlobals>,
  prefersDark: boolean,
): void {
  const g = { ...DEFAULT_GLOBALS, ...globals };
  const theme = g.theme === 'system' ? (prefersDark ? 'dark' : 'light') : g.theme;
  root.setAttribute('data-theme', theme);
  setOrRemove(root, 'data-accent', g.accent === 'petrol' ? null : g.accent);
  setOrRemove(root, 'data-palette', g.palette === 'soft' ? 'soft' : null);
  setOrRemove(root, 'data-density', g.density === 'regular' ? null : g.density);
  setOrRemove(root, 'data-reduce-motion', g.motion === 'reduce' ? '' : null);
  root.lang = g.lang;
}

function setOrRemove(root: HTMLElement, name: string, value: string | null): void {
  if (value === null) root.removeAttribute(name);
  else root.setAttribute(name, value);
}
