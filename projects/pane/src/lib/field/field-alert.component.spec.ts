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

  function setup() {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges(); // whenStable() would wait for the timers faked above
    const find = <T extends HTMLElement>(selector: string) =>
      fixture.nativeElement.querySelector(selector) as T;
    const show = (error: string | undefined) => {
      fixture.componentInstance.error.set(error);
      fixture.detectChanges();
    };
    const spoken = () => find('[role=alert]').textContent;
    return { fixture, input: find('input'), button: find('button'), show, spoken };
  }

  it('is an empty live region from the start, for screen readers only', () => {
    const { fixture, spoken } = setup();
    expect(spoken()).toBe('');
    expect(fixture.nativeElement.querySelector('[role=alert]').className).toBe('pn-field-alert');
  });

  it('announces an error that appears while the control has the focus', () => {
    const { input, show, spoken } = setup();
    input.focus();
    show('This code is wrong.');
    expect(spoken()).toBe('This code is wrong.');
    show('This code has expired.');
    expect(spoken()).toBe('This code has expired.');
    show(undefined);
    expect(spoken()).toBe('');
  });

  it('stays silent without the focus, also when the user gets there later', () => {
    const { input, button, show, spoken } = setup();
    button.focus();
    show('This code is wrong.');
    expect(spoken()).toBe('');
    input.focus(); // the field reads its error now, as its description
    show('This code is wrong.');
    expect(spoken()).toBe('');
  });

  it('leaves the text only for a moment, so that nobody finds the error twice', () => {
    const { fixture, input, show, spoken } = setup();
    input.focus();
    show('This code is wrong.');
    vi.advanceTimersByTime(7000);
    fixture.detectChanges();
    expect(spoken()).toBe('');
    show(undefined);
    show('This code is wrong.');
    expect(spoken()).toBe('This code is wrong.');
  });

  it('gives a new error its full time', () => {
    const { fixture, input, show, spoken } = setup();
    input.focus();
    show('This code is wrong.');
    vi.advanceTimersByTime(6000);
    show('This code has expired.');
    vi.advanceTimersByTime(6000);
    fixture.detectChanges();
    expect(spoken()).toBe('This code has expired.');
  });
});
