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

## Rules

- Every control needs a visible label or a `label` input (it becomes the accessible name).
- Group related fields with `FieldGroup`; show errors next to the field, not only in colour.
- Keep the primary action of a form as the only `filled` button.
