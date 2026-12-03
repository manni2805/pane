import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PnI18n } from '../i18n/pn-i18n';
import { PnAmount } from './amount.component';

@Component({
  imports: [PnAmount],
  template: `<pn-amount [value]="value()" [decimal]="decimal()" />`,
})
class ValueHost {
  readonly value = signal<string | number | undefined>(undefined);
  readonly decimal = signal<',' | '.' | undefined>(undefined);
}

@Component({
  imports: [PnAmount],
  template: `<pn-amount value="€1.00">
    @if (shown()) {
      {{ text() }}
    }
  </pn-amount>`,
})
class ContentHost {
  readonly text = signal('€12,200.67');
  readonly shown = signal(true);
}

@Component({
  selector: 'pn-test-wrapper',
  imports: [PnAmount],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<pn-amount><ng-content /></pn-amount>',
})
// eslint-disable-next-line @typescript-eslint/no-extraneous-class -- a wrapper without inputs
class Wrapper {}

@Component({
  imports: [Wrapper],
  template: '<pn-test-wrapper>{{ text() }}</pn-test-wrapper>',
})
class WrapperHost {
  readonly text = signal('€1.10');
}

function render(value: string | number, lang: 'de' | 'en' = 'en', decimal?: ',' | '.') {
  TestBed.inject(PnI18n).setLang(lang);
  const fixture = TestBed.createComponent(ValueHost);
  fixture.componentInstance.value.set(value);
  fixture.componentInstance.decimal.set(decimal);
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement.querySelector('pn-amount') as HTMLElement };
}

const amount = (root: HTMLElement) => root.querySelector('pn-amount') as HTMLElement;
const minor = (host: HTMLElement) => host.querySelector('.pn-amt-minor')?.textContent;

describe('PnAmount', () => {
  // PnI18n.setLang() writes <html lang>; leave the document as it was for the next spec.
  afterEach(() => {
    document.documentElement.lang = '';
    vi.unstubAllGlobals();
  });

  it.each([
    ['en', '€12,200.67', '.67'],
    ['en', '+€150.00', '.00'],
    ['en', '€0.05', '.05'],
    ['de', '12.200,67 €', ',67 €'],
    ['de', '+150,00 €', ',00 €'],
    ['de', '−1,50 €', ',50 €'],
  ] as const)('sets the cents of %s %s apart', (lang, value, cents) => {
    const { host } = render(value, lang);
    expect([...host.classList].sort()).toEqual(['pn-amt', 'pn-amt-lg']);
    expect(minor(host)).toBe(cents);
  });

  it('keeps the amount one continuous text for screen readers', () => {
    const { host } = render('12.200,67 €', 'de');
    expect(host.textContent).toBe('12.200,67 €');
    expect(host.querySelector('[aria-hidden], [aria-label]')).toBeNull();
  });

  it.each([
    ['en', '€12,200'],
    ['en', '62%'],
    ['en', '4.2 km'],
    ['en', '1.234'],
    ['de', '12.200 €'],
    ['de', '4,2 km'],
  ] as const)('leaves %s %s without cents unchanged', (lang, value) => {
    const { host } = render(value, lang);
    expect(host.className).toBe('pn-amt');
    expect(minor(host)).toBeUndefined();
    expect(host.textContent).toBe(value);
  });

  it('follows the language when it changes', () => {
    const { fixture, host } = render('1.284,50 €', 'en');
    expect(minor(host)).toBeUndefined();
    TestBed.inject(PnI18n).setLang('de');
    fixture.detectChanges();
    expect(minor(host)).toBe(',50 €');
  });

  it('lets decimal override the language', () => {
    expect(minor(render('1.284,50 €', 'en', ',').host)).toBe(',50 €');
    expect(minor(render('€1,284.50', 'de', '.').host)).toBe('.50');
  });

  it('accepts a number', () => {
    expect(render(12.25).host.textContent).toBe('12.25');
    expect(minor(render(12.25).host)).toBe('.25');
    expect(render(0).host.textContent).toBe('0');
  });

  it('renders nothing without a value', () => {
    const fixture = TestBed.createComponent(ValueHost);
    fixture.detectChanges();
    expect(amount(fixture.nativeElement).textContent).toBe('');
  });

  it('takes the amount as content, before the value input, and follows its changes', () => {
    TestBed.inject(PnI18n).setLang('en');
    const fixture = TestBed.createComponent(ContentHost);
    fixture.detectChanges();
    const host = amount(fixture.nativeElement);
    expect(host.textContent).toBe('€12,200.67');
    expect(minor(host)).toBe('.67');

    fixture.componentInstance.text.set('€9.99');
    fixture.detectChanges();
    expect(host.textContent).toBe('€9.99');
    expect(minor(host)).toBe('.99');

    fixture.componentInstance.shown.set(false);
    fixture.detectChanges();
    expect(host.textContent).toBe('€1.00');

    fixture.componentInstance.shown.set(true);
    fixture.detectChanges();
    expect(host.textContent).toBe('€9.99');
  });

  it('reads its content on the server, where no render hooks run', () => {
    vi.stubGlobal('ngServerMode', true);
    TestBed.inject(PnI18n).setLang('en');
    const fixture = TestBed.createComponent(ContentHost);
    fixture.detectChanges();
    expect(minor(amount(fixture.nativeElement))).toBe('.67');
  });

  it('follows content that an OnPush component passes through', async () => {
    TestBed.inject(PnI18n).setLang('en');
    const fixture = TestBed.createComponent(WrapperHost);
    await fixture.whenStable();
    expect(minor(amount(fixture.nativeElement))).toBe('.10');
    fixture.componentInstance.text.set('€2.20');
    await fixture.whenStable();
    expect(amount(fixture.nativeElement).textContent).toBe('€2.20');
  });
});
