import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnSplitView } from './split-view.component';

@Component({
  imports: [PnSplitView],
  template: `<pn-split-view class="app-own" [show]="show()">
      <p pnDetail>Appointment</p>
      <ul pnList></ul>
    </pn-split-view>
    <pn-split-view />`,
})
class Host {
  readonly show = signal<'list' | 'detail'>('detail');
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const views = (fixture.nativeElement as HTMLElement).querySelectorAll('pn-split-view');
  return { fixture, view: views[0]!, plain: views[1]!, host: fixture.componentInstance };
}

describe('PnSplitView', () => {
  it('puts the list before the detail, whatever the order in the template', () => {
    const { view } = setup();
    expect(Array.from(view.children, (c) => c.className)).toEqual([
      'pn-split-list',
      'pn-split-detail',
    ]);
    expect(view.querySelector('.pn-split-list > ul')).not.toBeNull();
    expect(view.querySelector('.pn-split-detail > p')?.textContent).toBe('Appointment');
  });

  it('shows the list by default on phones', () => {
    const { plain } = setup();
    expect(Array.from(plain.classList).sort()).toEqual(['pn-split', 'pn-split-show-list']);
  });

  it('switches the pane with show and keeps the classes of the app', () => {
    const { fixture, view, host } = setup();
    expect(Array.from(view.classList).sort()).toEqual([
      'app-own',
      'pn-split',
      'pn-split-show-detail',
    ]);
    host.show.set('list');
    fixture.detectChanges();
    expect(Array.from(view.classList).sort()).toEqual([
      'app-own',
      'pn-split',
      'pn-split-show-list',
    ]);
  });
});
