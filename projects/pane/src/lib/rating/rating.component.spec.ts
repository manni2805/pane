import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { PN_ICON_PATHS } from '../../icons/pane-icons';
import { PnI18n } from '../i18n/pn-i18n';
import { PnRating } from './rating.component';

@Component({
  imports: [PnRating],
  template: `<pn-rating
    [value]="value()"
    [max]="max()"
    [showValue]="showValue()"
    [count]="count()"
    [label]="label()"
  />`,
})
class DisplayHost {
  readonly value = signal<number | undefined>(4.6);
  readonly max = signal(5);
  readonly showValue = signal(false);
  readonly count = signal<number | undefined>(undefined);
  readonly label = signal<string | undefined>(undefined);
}

@Component({
  imports: [PnRating],
  template: `<pn-rating [(value)]="value" />
    <pn-rating [(value)]="value" name="stay" [max]="3" label="Your stay" />`,
})
class InputHost {
  readonly value = signal<number | undefined>(undefined);
}

@Component({
  imports: [PnRating],
  template: `<pn-rating [value]="2" (valueChange)="picked = $event" />`,
})
class OutputHost {
  picked: number | undefined;
}

@Component({
  imports: [PnRating, ReactiveFormsModule],
  template: `<pn-rating [formControl]="control" />`,
})
class FormHost {
  readonly control = new FormControl<number | null>(2);
}

@Component({
  imports: [PnRating, ReactiveFormsModule],
  template: `<form [formGroup]="form">
    <pn-rating formControlName="field" />
    <button type="reset">Reset</button>
  </form>`,
})
class ResetHost {
  readonly form = new FormGroup({ field: new FormControl(2, { nonNullable: true }) });
}

function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  const ratings = Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('pn-rating'),
  );
  const rating = ratings[0]!;
  /** How far each star is filled, in percent. */
  const fill = () =>
    Array.from(rating.querySelectorAll('.pn-star')).map((s) =>
      Math.round(parseFloat(s.querySelector<HTMLElement>('.pn-star-clip')?.style.width ?? '0')),
    );
  const radios = (el = rating) => Array.from(el.querySelectorAll('input'));
  return { fixture, ratings, rating, fill, radios, host: fixture.componentInstance };
}

describe('PnRating', () => {
  const lang = document.documentElement.lang;
  beforeEach(() => {
    document.documentElement.lang = 'en';
  });
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.lang = lang;
  });

  describe('display', () => {
    it('is one image without controls; the stars are filled up to the value', () => {
      const { rating, fill, radios } = setup(DisplayHost);
      expect(rating.classList).toContain('pn-rating');
      expect(rating.classList).not.toContain('pn-rating-input');
      expect(rating.getAttribute('role')).toBe('img');
      expect(radios()).toHaveLength(0);
      expect(rating.querySelectorAll('.pn-rating-stars > .pn-star')).toHaveLength(5);
      expect(fill()).toEqual([100, 100, 100, 100, 60]);
    });

    it('draws an outline and a clipped filled star with the star icon', async () => {
      const { rating, host, fixture } = setup(DisplayHost);
      const star = rating.querySelector('.pn-star')!;
      expect(star.querySelector('svg.pn-star-empty path')?.getAttribute('d')).toBe(
        PN_ICON_PATHS.star,
      );
      expect(star.querySelector('.pn-star-clip > svg.pn-star-full path')?.getAttribute('d')).toBe(
        PN_ICON_PATHS.star,
      );
      for (const svg of Array.from(star.querySelectorAll('svg'))) {
        expect(svg.getAttribute('aria-hidden')).toBe('true');
      }
      host.value.set(undefined);
      await fixture.whenStable();
      expect(rating.querySelector('.pn-star-clip')).toBeNull();
    });

    it('is named in the language of the page with its number format', async () => {
      const { rating, fixture } = setup(DisplayHost);
      expect(rating.getAttribute('aria-label')).toBe('4.6 of 5 stars');
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(rating.getAttribute('aria-label')).toBe('4,6 von 5 Sternen');
    });

    it('shows the number and the count in the format of the language', async () => {
      const { rating, host, fixture } = setup(DisplayHost);
      const texts = () => [
        rating.querySelector('.pn-rating-value')?.textContent?.trim(),
        rating.querySelector('.pn-rating-count')?.textContent?.trim(),
      ];
      expect(texts()).toEqual([undefined, undefined]);
      host.showValue.set(true);
      host.count.set(1280);
      host.value.set(4.5678);
      await fixture.whenStable();
      expect(texts()).toEqual(['4.6', '(1,280)']);
      expect(rating.querySelector('.pn-rating-value')?.getAttribute('aria-hidden')).toBe('true');
      expect(rating.querySelector('.pn-rating-count')?.getAttribute('aria-hidden')).toBe('true');
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(texts()).toEqual(['4,6', '(1.280)']);
    });

    it('shows a count of zero', async () => {
      const { rating, host, fixture } = setup(DisplayHost);
      host.count.set(0);
      await fixture.whenStable();
      expect(rating.querySelector('.pn-rating-count')?.textContent?.trim()).toBe('(0)');
    });

    it('takes another maximum and an own label', async () => {
      const { rating, fill, host, fixture } = setup(DisplayHost);
      host.max.set(3);
      host.value.set(2);
      await fixture.whenStable();
      expect(fill()).toEqual([100, 100, 0]);
      expect(rating.getAttribute('aria-label')).toBe('2 of 3 stars');
      host.label.set('Average of all guests: 2 of 3');
      await fixture.whenStable();
      expect(rating.getAttribute('aria-label')).toBe('Average of all guests: 2 of 3');
    });
  });

  describe('input', () => {
    it('becomes a radio group as soon as somebody listens to the value', () => {
      for (const { rating, radios } of [setup(InputHost), setup(OutputHost), setup(FormHost)]) {
        expect(rating.classList).toContain('pn-rating');
        expect(rating.classList).toContain('pn-rating-input');
        expect(rating.getAttribute('role')).toBe('radiogroup');
        expect(radios()).toHaveLength(5);
      }
    });

    it('names the group and every star in the language of the page', async () => {
      const { rating, ratings, radios, fixture } = setup(InputHost);
      expect(rating.getAttribute('aria-label')).toBe('Rating');
      expect(ratings[1]?.getAttribute('aria-label')).toBe('Your stay');
      expect(radios().map((r) => r.getAttribute('aria-label'))).toEqual([
        '1 star',
        '2 stars',
        '3 stars',
        '4 stars',
        '5 stars',
      ]);
      TestBed.inject(PnI18n).setLang('de');
      await fixture.whenStable();
      expect(rating.getAttribute('aria-label')).toBe('Bewertung');
      expect(radios()[0]?.getAttribute('aria-label')).toBe('1 Stern');
      expect(radios()[1]?.getAttribute('aria-label')).toBe('2 Sterne');
    });

    it('uses native radios with one name per group, so that the arrow keys work', () => {
      const { radios, ratings } = setup(InputHost);
      expect(radios().map((r) => r.type)).toEqual(Array(5).fill('radio'));
      expect(new Set(radios().map((r) => r.name)).size).toBe(1);
      expect(radios()[0]?.name).not.toBe('');
      expect(radios(ratings[1]).map((r) => r.name)).toEqual(['stay', 'stay', 'stay']);
      expect(radios().map((r) => r.parentElement?.className)).toEqual(Array(5).fill('pn-rate'));
    });

    it('fills the stars up to the picked one and writes back through [(value)]', async () => {
      const { radios, fill, host, fixture } = setup(InputHost);
      expect(fill()).toEqual([0, 0, 0, 0, 0]);
      radios()[3]?.click();
      await fixture.whenStable();
      expect(host.value()).toBe(4);
      expect(fill()).toEqual([100, 100, 100, 100, 0]);
      expect(radios().map((r) => r.checked)).toEqual([false, false, false, true, false]);
    });

    it('works with [value] and (valueChange)', () => {
      const { radios, host } = setup(OutputHost);
      radios()[4]?.click();
      expect(host.picked).toBe(5);
    });
  });

  describe('ControlValueAccessor', () => {
    it('shows the value of the control and writes a pick back', async () => {
      const { radios, fill, host, fixture } = setup(FormHost);
      expect(fill()).toEqual([100, 100, 0, 0, 0]);
      host.control.setValue(3);
      await fixture.whenStable();
      expect(fill()).toEqual([100, 100, 100, 0, 0]);
      expect(host.control.dirty).toBe(false);
      radios()[0]?.click();
      expect(host.control.value).toBe(1);
      expect(host.control.dirty).toBe(true);
    });

    it('shows the old value when the app takes a pick back at once', async () => {
      const { radios, host, fixture } = setup(FormHost);
      host.control.valueChanges.subscribe((v) => {
        if (v !== 2) host.control.setValue(2);
      });
      radios()[4]?.click();
      await fixture.whenStable();
      expect(radios().map((r) => r.checked)).toEqual([false, true, false, false, false]);
    });

    it('is touched when focus leaves the stars, not when it moves between them', () => {
      const { radios, host } = setup(FormHost);
      radios()[1]?.focus();
      radios()[2]?.focus();
      expect(host.control.touched).toBe(false);
      radios()[2]?.blur();
      expect(host.control.touched).toBe(true);
    });

    it('is empty after a reset to null', async () => {
      const { radios, fill, host, fixture } = setup(FormHost);
      host.control.reset();
      await fixture.whenStable();
      expect(fill()).toEqual([0, 0, 0, 0, 0]);
      expect(radios().map((r) => r.checked)).toEqual([false, false, false, false, false]);
    });

    it('cannot be changed while the control is disabled', async () => {
      const { rating, radios, host, fixture } = setup(FormHost);
      host.control.disable();
      await fixture.whenStable();
      expect(radios().map((r) => r.disabled)).toEqual(Array(5).fill(true));
      expect(rating.getAttribute('aria-disabled')).toBe('true');
      host.control.enable();
      await fixture.whenStable();
      expect(radios().map((r) => r.disabled)).toEqual(Array(5).fill(false));
      expect(rating.hasAttribute('aria-disabled')).toBe(false);
    });

    it('keeps the initial value when a reset button resets an unchanged form', async () => {
      const { radios, host, fixture } = setup(ResetHost);
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(2);
      expect(radios().map((r) => r.checked)).toEqual([false, true, false, false, false]);
    });

    it('goes back to the initial value when a reset button resets a changed form', async () => {
      const { radios, host, fixture } = setup(ResetHost);
      radios()[4]?.click();
      await fixture.whenStable();
      (fixture.nativeElement as HTMLElement)
        .querySelector<HTMLElement>('button[type=reset]')
        ?.click();
      await fixture.whenStable();
      expect(host.form.value.field).toBe(2);
      expect(radios().map((r) => r.checked)).toEqual([false, true, false, false, false]);
    });
  });
});
