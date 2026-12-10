# How to use Pane controls in forms

Pane's form controls work with two-way binding (`model()`) and with Angular forms (`ControlValueAccessor`).

## Two-way binding with signals

```ts
import { Component, signal } from '@angular/core';
import { PnSegmented } from '@manni2805/pane';

@Component({
  imports: [PnSegmented],
  template: `<pn-segmented label="Type" [options]="types" [(value)]="type" />`,
})
export class EntryForm {
  readonly types = [
    { value: 'expense', label: 'Expense' },
    { value: 'income', label: 'Income' },
  ];
  readonly type = signal('expense');
}
```

## Reactive forms

```ts
import { FormControl, ReactiveFormsModule } from '@angular/forms';

readonly type = new FormControl('expense');
```

```html
<pn-segmented label="Type" [options]="types" [formControl]="type" />
```

`disable()` on the control disables the Pane component.

## Amount fields with a currency sign

The currency sign sits in the field, not in an icon: before the amount in English, after it in German. Follow the language of the app with `PnI18n`:

```ts
import { Component, computed, inject, signal } from '@angular/core';
import { PnI18n, PnTextField } from '@manni2805/pane';

@Component({
  imports: [PnTextField],
  template: `<pn-text-field
    label="Amount"
    inputmode="decimal"
    [prefix]="en() ? '€' : undefined"
    [suffix]="en() ? undefined : '€'"
    [(value)]="amount"
  />`,
})
export class AmountField {
  private readonly i18n = inject(PnI18n);
  protected readonly en = computed(() => this.i18n.lang() === 'en');
  readonly amount = signal('');
}
```

The value is the typed text without the sign. Screen readers hear the sign once, as the start of the field's description; put a unit that matters more than the currency into the label as well.

## Further descriptions of a field

A field describes itself with its hint or error (and its prefix or suffix). When something else on the page also explains the field, e.g. a checklist of password rules below it, pass its id with `describedBy`. The field keeps its own description first and appends the ids in their order:

```html
<pn-text-field label="New password" type="password" hint="Not your e-mail password" describedBy="password-rules" [(value)]="password" />
<ul id="password-rules">
  <li>At least 12 characters (met)</li>
</ul>
```

Several ids are separated by spaces. The ids must be unique on the page.

## Rules

- Every control needs a visible label or a `label` input (it becomes the accessible name).
- Group related fields with `FieldGroup`; show errors next to the field, not only in colour.
- Keep the primary action of a form as the only `filled` button.
