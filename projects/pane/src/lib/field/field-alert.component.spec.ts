import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnFieldAlert } from './field-alert.component';

@Component({
  imports: [PnFieldAlert],
  template: `<input id="code" /><span pnFieldAlert controlId="code" [error]="error()"></span
    ><button>Save</button>`,
})
class Host {
  readonly error = signal<string | undefined>(undefined);
}

describe('PnFieldAlert', () => {
  beforeEach(() => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }));
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  async function setup() {
    const fixture = TestBed.createComponent(Host);
    fixture.autoDetectChanges();
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const find = <T extends HTMLElement>(selector: string) =>
      fixture.nativeElement.querySelector(selector) as T;
    const show = async (error: string | undefined) => {
      fixture.componentInstance.error.set(error);
      await fixture.whenStable();
    };
    const spoken = () => find('[role=alert]').textContent;
    return { fixture, input: find('input'), button: find('button'), show, spoken };
  }

  it('is an empty live region from the start, for screen readers only', async () => {
    const { fixture, spoken } = await setup();
    expect(spoken()).toBe('');
    expect(fixture.nativeElement.querySelector('[role=alert]').className).toBe('pn-field-alert');
  });

  it('announces an error that appears while the control has the focus', async () => {
    const { input, show, spoken } = await setup();
    input.focus();
    await show('This code is wrong.');
    expect(spoken()).toBe('This code is wrong.');
    await show('This code has expired.');
    expect(spoken()).toBe('This code has expired.');
    await show(undefined);
    expect(spoken()).toBe('');
  });

  it('stays silent without the focus, also when the user gets there later', async () => {
    const { input, button, show, spoken } = await setup();
    button.focus();
    await show('This code is wrong.');
    expect(spoken()).toBe('');
    input.focus(); // the field reads its error now, as its description
    await show('This code is wrong.');
    expect(spoken()).toBe('');
  });

  it('leaves the text only for a moment, so that nobody finds the error twice', async () => {
    const { fixture, input, show, spoken } = await setup();
    input.focus();
    await show('This code is wrong.');
    vi.advanceTimersByTime(7000);
    await fixture.whenStable();
    expect(spoken()).toBe('');
    await show(undefined);
    await show('This code is wrong.');
    expect(spoken()).toBe('This code is wrong.');
  });

  it('gives a new error its full time', async () => {
    const { fixture, input, show, spoken } = await setup();
    input.focus();
    await show('This code is wrong.');
    vi.advanceTimersByTime(6000);
    await show('This code has expired.');
    vi.advanceTimersByTime(6000);
    await fixture.whenStable();
    expect(spoken()).toBe('This code has expired.');
  });
});
