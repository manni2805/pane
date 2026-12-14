import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { PnCodeField } from './code-field.component';

@Component({
  imports: [PnCodeField],
  template: `<pn-code-field
      class="app-own"
      label="Code from the app"
      [length]="length()"
      [hint]="hint()"
      [error]="error()"
      [disabled]="disabled()"
      [(value)]="value"
      (completed)="onCompleted($event)"
    />
    <pn-code-field id="sms" name="sms" label="Code" enterkeyhint="go" required />`,
})
class Host {
  readonly length = signal<number | string | undefined>(undefined);
  readonly hint = signal<string | undefined>(undefined);
  readonly error = signal<string | undefined>(undefined);
  readonly disabled = signal(false);
  readonly value = signal('');
  readonly completed: string[] = [];
  onCompleted(code: string): void {
    this.completed.push(code);
  }
}

@Component({
  imports: [PnCodeField, ReactiveFormsModule],
  template: `<pn-code-field
    label="Code"
    [formControl]="control"
    (completed)="onCompleted($event)"
  />`,
})
class FormHost {
  readonly control = new FormControl<string | null>('');
  onCompleted: (code: string) => void = () => {};
}

@Component({
  imports: [PnCodeField, FormsModule],
  template: `<form><pn-code-field name="code" label="Code" [(ngModel)]="code" /></form>`,
})
class TemplateFormHost {
  readonly code = signal('12');
}

async function setup<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  fixture.autoDetectChanges();
  document.body.appendChild(fixture.nativeElement);
  await fixture.whenStable();
  const el = fixture.nativeElement as HTMLElement;
  const field = el.querySelector<HTMLElement>('pn-code-field')!;
  const input = field.querySelector('input')!;
  /** Replaces the selection as typing and pasting do; the caret is behind the new text. */
  const enter = async (text: string, init: InputEventInit = {}) => {
    const before = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: !init.isComposing,
      data: text,
      ...init,
    });
    if (!input.dispatchEvent(before)) return await fixture.whenStable();
    input.setRangeText(text, input.selectionStart!, input.selectionEnd!, 'end');
    input.dispatchEvent(new InputEvent('input', { bubbles: true, ...init }));
    await fixture.whenStable();
  };
  const select = (from: number, to = from) => {
    input.focus();
    input.setSelectionRange(from, to);
  };
  return { fixture, el, field, input, enter, select, host: fixture.componentInstance };
}

describe('PnCodeField', () => {
  afterEach(() => (document.body.innerHTML = ''));

  describe('markup and ARIA', () => {
    it('is one native input in the markup of a text field', async () => {
      const { field, input } = await setup(Host);
      expect(field.querySelectorAll('input')).toHaveLength(1);
      expect(field.classList).toContain('pn-code-field');
      expect(field.classList).toContain('app-own');
      expect(input.parentElement?.className).toBe('pn-field');
      const label = field.querySelector('label')!;
      expect(label.textContent).toBe('Code from the app');
      expect(label.control).toBe(input);
    });

    it('asks the phone for digits and for the code it has received, without a maxlength', async () => {
      const { input } = await setup(Host);
      expect(input.type).toBe('text');
      expect(input.getAttribute('inputmode')).toBe('numeric');
      expect(input.getAttribute('autocomplete')).toBe('one-time-code');
      expect(input.hasAttribute('maxlength')).toBe(false);
    });

    it('passes id, name, enterkeyhint and required on to the input', async () => {
      const { el } = await setup(Host);
      const input = el.querySelectorAll('input')[1]!;
      expect(input.id).toBe('sms');
      expect(input.name).toBe('sms');
      expect(input.getAttribute('enterkeyhint')).toBe('go');
      expect(input.required).toBe(true);
      expect(document.querySelectorAll('#sms')).toHaveLength(1);
    });

    it('describes the input with the hint and replaces it with the error', async () => {
      const { fixture, input, host } = await setup(Host);
      const line = () => document.getElementById(input.getAttribute('aria-describedby') ?? '');
      host.hint.set('Six digits');
      await fixture.whenStable();
      expect(line()?.textContent?.trim()).toBe('Six digits');
      host.error.set('This code is wrong.');
      await fixture.whenStable();
      expect(line()?.textContent?.trim()).toBe('This code is wrong.');
      expect(input.getAttribute('aria-invalid')).toBe('true');
    });

    it('announces an error only while the input has the focus', async () => {
      const { fixture, field, input, host } = await setup(Host);
      const spoken = () => field.querySelector('[role=alert]')?.textContent;
      host.error.set('Enter the code.');
      await fixture.whenStable();
      expect(spoken()).toBe('');
      input.focus();
      host.error.set('This code is wrong.');
      await fixture.whenStable();
      expect(spoken()).toBe('This code is wrong.');
    });

    it('is disabled through the input and can be focused from code', async () => {
      const { fixture, input, host } = await setup(Host);
      (fixture.debugElement.children[0]!.componentInstance as PnCodeField).focus();
      expect(document.activeElement).toBe(input);
      host.disabled.set(true);
      await fixture.whenStable();
      expect(input.disabled).toBe(true);
    });
  });

  describe('digits', () => {
    it('keeps the value as a string with its leading zeros, in both directions', async () => {
      const { fixture, input, enter, host } = await setup(Host);
      await enter('0');
      await enter('0');
      await enter('7');
      expect(host.value()).toBe('007');
      host.value.set('0042');
      await fixture.whenStable();
      expect(input.value).toBe('0042');
    });

    it.each([
      ['123 456', '123456'],
      [' 123-456\n', '123456'],
      ['Code: 12', '12'],
      ['1234567', '123456'],
      ['１２３４５６', '123456'],
      ['٠١٢٣٤٥', '012345'],
      ['۶۷۸۹', '6789'],
      ['abc', ''],
    ])('turns a pasted %j into %j', async (pasted, code) => {
      const { input, enter, host } = await setup(Host);
      await enter(pasted);
      expect(input.value).toBe(code);
      expect(host.value()).toBe(code);
    });

    it('cuts to `length`; nonsense counts as 6', async () => {
      const { fixture, input, enter, select, host } = await setup(Host);
      host.length.set('8');
      await fixture.whenStable();
      await enter('1234 5678 9');
      expect(input.value).toBe('12345678');
      host.length.set('many');
      await fixture.whenStable();
      select(0, 8);
      await enter('1234567');
      expect(input.value).toBe('123456');
    });

    it('never shows the app a value with other characters', async () => {
      const { fixture, enter, host } = await setup(Host);
      const seen: string[] = [];
      const field = fixture.debugElement.children[0]!.componentInstance as PnCodeField;
      field.value.subscribe((value) => seen.push(value));
      await enter('12 3x');
      await enter('y');
      expect(seen).toEqual(['123']);
      expect(host.value()).toBe('123');
    });

    it('leaves the caret where the user corrects', async () => {
      const { input, enter, select } = await setup(Host);
      await enter('1256');
      select(2);
      await enter('3');
      expect([input.value, input.selectionStart]).toEqual(['12356', 3]);
      await enter(' 4');
      expect([input.value, input.selectionStart]).toEqual(['123456', 4]);
      select(1);
      await enter('x');
      expect([input.value, input.selectionStart, input.selectionEnd]).toEqual(['123456', 1, 1]);
      select(6);
      await enter('7');
      expect([input.value, input.selectionStart]).toEqual(['123456', 6]);
    });

    it('does not disturb an input method before it has finished', async () => {
      const { fixture, input, enter, host } = await setup(Host);
      await enter('１', { isComposing: true });
      expect(input.value).toBe('１');
      expect(host.value()).toBe('');
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      await fixture.whenStable();
      expect(input.value).toBe('1');
      expect(host.value()).toBe('1');
      // Keyboards that compose plain digits fill the field as usual.
      await enter('2', { isComposing: true });
      expect(host.value()).toBe('12');
    });
  });

  // A cut code is always a wrong one, and an app that submits on `completed` would lose an attempt.
  describe('more digits than fit', () => {
    async function filled(value: string) {
      const all = await setup(Host);
      await all.enter(value);
      const { fixture, host, input } = all;
      const button = document.body.appendChild(document.createElement('button'));
      const reported: string[] = [];
      const seen: string[] = [];
      host.onCompleted = (code) => reported.push(code);
      (fixture.debugElement.children[0]!.componentInstance as PnCodeField).value.subscribe(
        (value) => seen.push(value),
      );
      const state = () => [input.value, input.selectionStart, input.selectionEnd];
      return { ...all, button, reported, seen, state };
    }

    it.each([
      ['a digit typed into a complete code', '123456', 2, 2, '9'],
      ['a digit typed behind a complete code', '123456', 6, 6, '9'],
      ['a shorter paste', '1234', 1, 1, '78 9'],
      ['a shorter paste over fewer digits', '123456', 1, 3, '789'],
    ])('refuses %s', async (_, code, from, to, text) => {
      const { enter, select, reported, seen, state } = await filled(code);
      select(from, to);
      await enter(text);
      expect(state()).toEqual([code, from, to]);
      expect([seen, reported]).toEqual([[], []]);
    });

    it('replaces the selected digits as usual', async () => {
      const { enter, select, reported, state } = await filled('123456');
      select(2, 3);
      await enter('9');
      expect(state()).toEqual(['129456', 3, 3]);
      expect(reported).toEqual(['129456']);
    });

    it.each([
      ['behind the start of a code', '1', 1, 1, '654 321'],
      ['before the start of a code', '12', 0, 0, '654321'],
      ['behind an old code', '123456', 6, 6, '654321'],
      ['into an old code', '123456', 1, 3, '654321'],
      ['with more digits than the code has', '12', 1, 1, '654321 99'],
    ])('lets a complete code pasted %s replace everything', async (_, code, from, to, text) => {
      const { enter, select, reported, seen, state } = await filled(code);
      select(from, to);
      await enter(text);
      expect(state()).toEqual(['654321', 6, 6]);
      expect([seen, reported]).toEqual([['654321'], ['654321']]);
    });

    it('does not report the same code pasted again', async () => {
      const { enter, select, reported, seen, state } = await filled('123456');
      select(2);
      await enter('123456');
      expect(state()).toEqual(['123456', 6, 6]);
      expect([seen, reported]).toEqual([[], []]);
    });

    it('does not count selected digits as replaced by a drop', async () => {
      const { enter, select, reported, state } = await filled('123456');
      select(2, 4); // Safari keeps the selection while the text is dropped elsewhere
      await enter('9', { inputType: 'insertFromDrop' });
      expect(state()).toEqual(['123456', 2, 4]);
      expect(reported).toEqual([]);
    });

    it('takes back the surplus of an input method when it has finished', async () => {
      const { fixture, input, enter, select, reported, seen, state } = await filled('123456');
      select(2);
      await enter('第９', { isComposing: true });
      expect(input.value).toBe('12第９3456');
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      await fixture.whenStable();
      expect(state()).toEqual(['123456', 2, 2]);
      expect([seen, reported]).toEqual([[], []]);
    });

    it('does not take the focus back when leaving the field ends the input method', async () => {
      const { input, button, enter, select } = await filled('123456');
      const range = vi.spyOn(input, 'setSelectionRange');
      select(2);
      await enter('９', { isComposing: true });
      button.focus();
      range.mockClear();
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      expect(input.value).toBe('123456');
      expect(range).not.toHaveBeenCalled();
    });

    // Safari confirms a composition in two steps: it deletes the composed text and inserts it again.
    it.each([
      ['takes back a surplus', '９９９', '123456', []],
      ['reports a code only once', '78', '127856', ['127856']],
    ])('%s of an input method in Safari', async (_, text, code, completed) => {
      const { fixture, input, enter, select, reported } = await filled('123456');
      select(2, 4);
      await enter(text, { isComposing: true, inputType: 'insertCompositionText' });
      input.setSelectionRange(2, 2 + text.length);
      await enter('', { isComposing: true, inputType: 'deleteCompositionText', data: null });
      await enter(text, { inputType: 'insertFromComposition' });
      input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
      await fixture.whenStable();
      expect(input.value).toBe(code);
      expect(reported).toEqual(completed);
    });

    it('lets the user delete from a longer value of the app', async () => {
      const { fixture, input, host } = await setup(Host);
      host.value.set('12345678');
      await fixture.whenStable();
      const before = { inputType: 'deleteContentBackward', bubbles: true, cancelable: true };
      expect(input.dispatchEvent(new InputEvent('beforeinput', before))).toBe(true);
    });

    it('keeps the first digits of a longer value that was filled in', async () => {
      const { fixture, input, reported } = await filled('12');
      input.value = '654 321 99'; // a password manager: no beforeinput
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await fixture.whenStable();
      expect(input.value).toBe('654321');
      expect(reported).toEqual(['654321']);
    });
  });

  describe('completed', () => {
    it('reports the code with the last digit, once', async () => {
      const { enter, host } = await setup(Host);
      await enter('12345');
      expect(host.completed).toEqual([]);
      await enter('6');
      expect(host.completed).toEqual(['123456']);
      await enter('7'); // too many, nothing changes
      await enter('x');
      expect(host.completed).toEqual(['123456']);
    });

    it('reports a corrected and a newly pasted code again', async () => {
      const { enter, select, host } = await setup(Host);
      await enter('123 456');
      select(5, 6);
      await enter('');
      await enter('9');
      select(0, 6);
      await enter('654321');
      expect(host.completed).toEqual(['123456', '123459', '654321']);
    });

    it('lets the app empty the field at once, also after pasting into an empty one', async () => {
      const { input, enter, host } = await setup(Host);
      host.onCompleted = () => host.value.set('');
      await enter('123456');
      expect([input.value, host.value()]).toEqual(['', '']);
    });

    it('does not report a code set by the app', async () => {
      const { fixture, host } = await setup(Host);
      host.value.set('123456');
      await fixture.whenStable();
      expect(host.completed).toEqual([]);
    });
  });

  describe('forms', () => {
    it('reads and writes the control and reports the code after the value', async () => {
      const { fixture, input, enter, host } = await setup(FormHost);
      const seen: unknown[] = [];
      host.onCompleted = (code) => seen.push([code, host.control.value]);
      host.control.setValue('123456');
      await fixture.whenStable();
      expect(input.value).toBe('123456');
      expect(host.control.pristine).toBe(true);
      expect(seen).toEqual([]);
      input.select();
      await enter('654 321');
      expect(host.control.dirty).toBe(true);
      expect(seen).toEqual([['654321', '654321']]);
    });

    it('can be emptied at once when the code is complete', async () => {
      const { input, enter, host } = await setup(FormHost);
      host.onCompleted = () => host.control.reset();
      await enter('123456');
      expect(input.value).toBe('');
      await enter('1');
      expect(host.control.value).toBe('1');
    });

    it('keeps a number from an untyped control as text', async () => {
      const { fixture, host } = await setup(FormHost);
      host.control.setValue(123456 as unknown as string);
      await fixture.whenStable();
      const field = fixture.debugElement.children[0]!.componentInstance as PnCodeField;
      expect(field.value()).toBe('123456');
    });

    it('becomes touched on blur and follows the disabled state', async () => {
      const { fixture, input, enter, host } = await setup(FormHost);
      input.focus();
      await enter('1');
      expect(host.control.touched).toBe(false);
      input.blur();
      expect(host.control.touched).toBe(true);
      host.control.disable();
      await fixture.whenStable();
      expect(input.disabled).toBe(true);
    });

    it('works with ngModel', async () => {
      const { input, enter, host } = await setup(TemplateFormHost);
      expect(input.value).toBe('12');
      input.setSelectionRange(2, 2);
      await enter('3');
      expect(host.code()).toBe('123');
    });
  });
});
