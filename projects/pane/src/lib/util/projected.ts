import {
  DestroyRef,
  afterEveryRender,
  inject,
  signal,
  type EmbeddedViewRef,
  type Signal,
  type TemplateRef,
} from '@angular/core';

export interface PnProjected {
  /** Text of the projected nodes, trimmed. Comments (Angular's anchors) do not count. */
  readonly text: Signal<string>;
  /** Whether there is any projected element or text. */
  readonly present: Signal<boolean>;
  /** Reads the nodes again; call it in `ngAfterContentChecked`. */
  read(): void;
}

/**
 * Looks at projected content: `template` is an `<ng-template>` around an `<ng-content>`. Angular has no
 * API that tells whether a slot is filled or what its text is, so a view of the template that is never
 * attached lists the nodes. `read()` covers the normal case (also on the server); the render hook covers
 * content that a wrapper component passes through, which changes without a check of this component.
 * Call it in an injection context.
 */
export function projected(template: Signal<TemplateRef<unknown> | undefined>): PnProjected {
  const text = signal('');
  const present = signal(false);
  let view: EmbeddedViewRef<unknown> | undefined;

  const read = () => {
    view ??= template()?.createEmbeddedView({});
    const nodes = ((view?.rootNodes ?? []) as Node[]).filter(
      (node) => node.nodeType !== 8 /* comment */,
    );
    const content = nodes
      .map((node) => node.textContent ?? '')
      .join('')
      .trim();
    text.set(content);
    present.set(content !== '' || nodes.some((node) => node.nodeType === 1 /* element */));
  };
  afterEveryRender({ read });
  inject(DestroyRef).onDestroy(() => view?.destroy());
  return { text: text.asReadonly(), present: present.asReadonly(), read };
}
