import { Component, TemplateRef, computed, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnAccordion, type PnAccordionItem } from './accordion.component';

@Component({
  imports: [PnAccordion],
  template: `<ng-template #title><em>Can I pay later?</em></ng-template>
    <ng-template #content><a href="#terms">Terms</a></ng-template>
    <pn-accordion class="app-own" [items]="items()" [multiple]="multiple()" [(open)]="open" />
    <pn-accordion [items]="items()" />`,
})
class Host {
  private readonly title = viewChild.required<TemplateRef<unknown>>('title');
  private readonly content = viewChild.required<TemplateRef<unknown>>('content');
  readonly items = computed<PnAccordionItem[]>(() => [
    { title: 'How do I cancel?', content: 'In the booking.' },
    { title: 'Is breakfast included?', content: 'Yes.' },
    { title: this.title(), content: this.content() },
  ]);
  readonly multiple = signal(false);
  readonly open = signal<number[]>([]);
}

async function render(open: number[] = []) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.open.set(open);
  fixture.autoDetectChanges();
  await fixture.whenStable();
  const all = (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-accordion');
  const el = all[0]!;
  const heads = Array.from(el.querySelectorAll<HTMLButtonElement>('button.pn-acc-head'));
  const panel = (i: number) =>
    el.querySelector<HTMLElement>(`[id="${heads[i]!.getAttribute('aria-controls')}"]`)!;
  const click = async (i: number) => {
    heads[i]!.click();
    await fixture.whenStable();
  };
  const expanded = () => heads.map((h) => h.getAttribute('aria-expanded') === 'true');
  const host = fixture.componentInstance;
  return { fixture, host, el, second: all[1]!, heads, panel, click, expanded };
}

describe('PnAccordion', () => {
  it('starts closed: buttons that control hidden regions named after them', async () => {
    const { el, heads, panel, expanded } = await render();
    expect(el.className.split(' ').sort()).toEqual(['app-own', 'pn-acc']);
    expect(heads).toHaveLength(3);
    expect(expanded()).toEqual([false, false, false]);
    heads.forEach((head, i) => {
      expect(head.type).toBe('button');
      expect(panel(i).hidden).toBe(true);
      expect(panel(i).getAttribute('role')).toBe('region');
      expect(panel(i).getAttribute('aria-labelledby')).toBe(head.id);
    });
    expect(heads[0]?.querySelector('.pn-acc-title')?.textContent).toBe('How do I cancel?');
    expect(heads[0]?.querySelector('svg')?.getAttribute('width')).toBe('20');
    expect(panel(1).querySelector('.pn-acc-body')?.textContent?.trim()).toBe('Yes.');
  });

  it('opens one section at a time and closes it again', async () => {
    const { host, el, panel, click, expanded } = await render();
    await click(1);
    expect(expanded()).toEqual([false, true, false]);
    expect(panel(1).hidden).toBe(false);
    expect(host.open()).toEqual([1]);
    const items = Array.from(el.querySelectorAll('.pn-acc-item'));
    expect(items.map((i) => i.classList.contains('pn-acc-open'))).toEqual([false, true, false]);
    await click(0);
    expect(expanded()).toEqual([true, false, false]);
    expect(panel(1).hidden).toBe(true);
    await click(0);
    expect(expanded()).toEqual([false, false, false]);
    expect(host.open()).toEqual([]);
  });

  it('keeps everything open with multiple', async () => {
    const { fixture, host, click, expanded } = await render([2]);
    host.multiple.set(true);
    await fixture.whenStable();
    await click(0);
    expect(host.open()).toEqual([2, 0]);
    expect(expanded()).toEqual([true, false, true]);
    await click(2);
    expect(host.open()).toEqual([0]);
  });

  it('follows the model from outside', async () => {
    const { fixture, host, expanded } = await render([1]);
    expect(expanded()).toEqual([false, true, false]);
    host.open.set([0]);
    await fixture.whenStable();
    expect(expanded()).toEqual([true, false, false]);
  });

  it('renders templates as title and content', async () => {
    const { heads, panel } = await render();
    expect(heads[2]?.querySelector('.pn-acc-title > em')?.textContent).toBe('Can I pay later?');
    expect(panel(2).querySelector('.pn-acc-body > a')?.textContent).toBe('Terms');
  });

  it('gives every accordion on the page its own ids and state', async () => {
    const { fixture, second, click } = await render();
    await click(0);
    expect(second.querySelector('[aria-expanded="true"]')).toBeNull();
    const ids = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('[id]')).map(
      (e) => e.id,
    );
    expect(ids).toHaveLength(12);
    expect(new Set(ids).size).toBe(12);
  });
});
