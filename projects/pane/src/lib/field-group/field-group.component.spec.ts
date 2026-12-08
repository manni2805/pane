import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnFieldGroup } from './field-group.component';

@Component({
  imports: [PnFieldGroup],
  template: `<pn-field-group [label]="label()" [hint]="hint()" [error]="error()" [id]="id()">
      <button type="button" class="first">Today</button>
      <button type="button">Yesterday</button>
    </pn-field-group>
    <pn-field-group label="Unit"><button type="button">Hours</button></pn-field-group>`,
})
class Host {
  readonly label = signal('Date');
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly id = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnFieldGroup],
  template: `<pn-field-group hint="Text hint">
    <b pnLabel>Type</b>
    <i pnHint>Rich hint</i>
    @if (failed()) {
      <i pnError>Choose a type.</i>
    }
    <button type="button">Income</button>
  </pn-field-group>`,
})
class SlotHost {
  readonly failed = signal(false);
}

@Component({
  imports: [PnFieldGroup],
  template: `<pn-field-group label="Type" hint="Text hint"
    ><span pnError>{{ error() }}</span></pn-field-group
  >`,
})
class BoundSlotHost {
  readonly error = signal('');
}

@Component({
  imports: [PnFieldGroup],
  template: `<pn-field-group label="Type" hint="Text hint" error="Text error">
    <ng-container pnHint>Plain hint</ng-container>
    @if (failed()) {
      <ng-container pnError>Plain error</ng-container>
    }
  </pn-field-group>`,
})
class TextSlotHost {
  readonly failed = signal(true);
}

/** Text that is actually rendered: subtrees hidden with display: none do not count. */
function visibleText(node: Node | null): string {
  if (!node) return '';
  if (node instanceof HTMLElement && node.style.display === 'none') return '';
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.trim() ?? '';
  return Array.from(node.childNodes).map(visibleText).filter(Boolean).join(' ');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const group = el.querySelector('pn-field-group') as HTMLElement;
  /** The text of the element an id attribute points to, as a screen reader gets it. */
  const referenced = (attribute: string) =>
    visibleText(document.getElementById(group.getAttribute(attribute) ?? ''));
  return { fixture, el, group, referenced, host: fixture.componentInstance };
}

describe('PnFieldGroup', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('is a group named by its visible label', async () => {
    const { group, referenced } = await setup(Host);
    expect(group.classList).toContain('pn-fieldgroup');
    expect(group.getAttribute('role')).toBe('group');
    expect(referenced('aria-labelledby')).toBe('Date');
    expect(group.firstElementChild?.className).toBe('pn-field-label');
  });

  it('keeps the controls as direct children, because the gap of pn-fieldgroup spaces them', async () => {
    const { group } = await setup(Host);
    expect(group.querySelector('.first')?.parentElement).toBe(group);
    expect(group.querySelector('.first')?.previousElementSibling?.className).toBe('pn-field-label');
  });

  it('has no description and no visible hint line without hint and error', async () => {
    const { group } = await setup(Host);
    expect(group.hasAttribute('aria-describedby')).toBe(false);
    expect(visibleText(group)).toBe('Date Today Yesterday');
    expect(group.querySelector<HTMLElement>('.pn-field-hint')?.style.display ?? 'none').toBe(
      'none',
    );
  });

  it('describes the group with the hint below the controls', async () => {
    const { fixture, group, referenced, host } = await setup(Host);
    host.hint.set('Only working days');
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Only working days');
    expect(group.lastElementChild?.classList).toContain('pn-field-hint');
    expect(group.querySelector('.pn-field-hint-error')).toBeNull();
    expect(group.querySelector('.pn-field-hint svg')).toBeNull();
  });

  it('replaces the hint with the error and a warning icon in the same place', async () => {
    const { fixture, group, referenced, host } = await setup(Host);
    host.hint.set('Only working days');
    host.error.set('Choose a date.');
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Choose a date.');
    const line = group.querySelectorAll('.pn-field-hint');
    expect(line).toHaveLength(1);
    expect(line[0]?.classList).toContain('pn-field-hint-error');
    expect(line[0]?.querySelector('path')?.getAttribute('d')).toBe(PN_ICON_PATHS.alert);
    host.error.set(undefined);
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Only working days');
  });

  it('gives every group its own ids and derives them from id when set', async () => {
    const { fixture, el, host, group } = await setup(Host);
    host.hint.set('Hint');
    await fixture.whenStable();
    const labels = Array.from(el.querySelectorAll('pn-field-group')).map((g) =>
      g.getAttribute('aria-labelledby'),
    );
    expect(new Set(labels).size).toBe(2);
    host.id.set('date');
    await fixture.whenStable();
    expect(group.getAttribute('aria-labelledby')).toBe('date-label');
    expect(group.getAttribute('aria-describedby')).toBe('date-hint');
    expect(referenced(group)).toBe('Hint');
  });

  it('takes label, hint and error as slots; a slot wins over the text input', async () => {
    const { fixture, group, referenced, host } = await setup(SlotHost);
    expect(referenced('aria-labelledby')).toBe('Type');
    expect(referenced('aria-describedby')).toBe('Rich hint');
    // The spans around the slots take no part in the layout of the hint line
    const slots = Array.from(group.querySelectorAll<HTMLElement>('.pn-field-hint > span > span'));
    expect(slots.map((s) => getComputedStyle(s).display)).toEqual(['contents', 'contents']);
    host.failed.set(true);
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Choose a type.');
    expect(group.querySelector('.pn-field-hint-error svg')).not.toBeNull();
    host.failed.set(false);
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Rich hint');
    expect(group.querySelector('.pn-field-hint-error')).toBeNull();
  });

  it('recognises a slot that holds only text', async () => {
    const { fixture, referenced, host } = await setup(TextSlotHost);
    expect(referenced('aria-describedby')).toBe('Plain error');
    host.failed.set(false);
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Text error');
  });

  it('counts a slot only while it has text', async () => {
    const { fixture, group, referenced, host } = await setup(BoundSlotHost);
    expect(referenced('aria-describedby')).toBe('Text hint');
    expect(group.querySelector('.pn-field-hint-error')).toBeNull();
    host.error.set('Choose a type.');
    await fixture.whenStable();
    expect(referenced('aria-describedby')).toBe('Choose a type.');
  });
});

function referenced(group: HTMLElement): string {
  return visibleText(document.getElementById(group.getAttribute('aria-describedby') ?? ''));
}
