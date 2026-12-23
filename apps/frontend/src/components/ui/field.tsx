import type { JSX } from '@solidjs/web';
import { For, Show, omit } from 'solid-js';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Label } from './label';
import { Separator } from './separator';

type DivProps = JSX.HTMLAttributes<HTMLDivElement> & { class?: string; children?: JSX.Element };

export function FieldSet(
  props: JSX.FieldsetHTMLAttributes<HTMLFieldSetElement> & {
    class?: string;
    children?: JSX.Element;
  },
) {
  const rest = omit(props, 'class');
  return (
    <fieldset
      data-slot="field-set"
      class={cn(
        'flex flex-col gap-6',
        'has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3',
        props.class,
      )}
      {...rest}
    />
  );
}
export function FieldLegend(
  props: JSX.HTMLAttributes<HTMLLegendElement> & {
    class?: string;
    children?: JSX.Element;
    variant?: 'legend' | 'label';
  },
) {
  const rest = omit(props, 'class', 'variant');
  return (
    <legend
      data-slot="field-legend"
      data-variant={props.variant ?? 'legend'}
      class={cn(
        'mb-3 font-medium',
        props.variant === 'label' ? 'text-sm' : 'text-base',
        props.class,
      )}
      {...rest}
    />
  );
}
export function FieldGroup(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <div
      data-slot="field-group"
      class={cn(
        'group/field-group @container/field-group flex w-full flex-col gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4',
        props.class,
      )}
      {...rest}
    />
  );
}
const fieldVariants = cva('group/field flex w-full gap-3 data-[invalid=true]:text-destructive', {
  variants: {
    orientation: {
      vertical: ['flex-col [&>*]:w-full [&>.sr-only]:w-auto'],
      horizontal: [
        'flex-row items-center',
        '[&>[data-slot=field-label]]:flex-auto',
        'has-[>[data-slot=field-content]]:items-start has-[>[data-slot=field-content]]:[&>[data-slot=checkbox],[data-slot=radio-group-item]]:mt-px',
      ],
      responsive: [
        'flex-col [&>*]:w-full [&>.sr-only]:w-auto @md/field-group:flex-row @md/field-group:items-center @md/field-group:[&>*]:w-auto',
        '@md/field-group:[&>[data-slot=field-label]]:flex-auto',
        '@md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:has-[>[data-slot=field-content]]:[&>[data-slot=checkbox],[data-slot=radio-group-item]]:mt-px',
      ],
    },
  },
  defaultVariants: { orientation: 'vertical' },
});
export function Field(props: DivProps & VariantProps<typeof fieldVariants>) {
  const rest = omit(props, 'class', 'orientation');
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={props.orientation ?? 'vertical'}
      class={cn(fieldVariants({ orientation: props.orientation }), props.class)}
      {...rest}
    />
  );
}
export function FieldContent(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <div
      data-slot="field-content"
      class={cn('group/field-content flex flex-1 flex-col gap-1.5 leading-snug', props.class)}
      {...rest}
    />
  );
}
export function FieldLabel(
  props: JSX.LabelHTMLAttributes<HTMLLabelElement> & { class?: string; children?: JSX.Element },
) {
  const rest = omit(props, 'class');
  return (
    <Label
      data-slot="field-label"
      class={cn(
        'group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50',
        'has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border *:data-[slot=field]:p-4',
        'has-checked:bg-primary/5 has-checked:border-primary dark:has-checked:bg-primary/10',
        props.class,
      )}
      {...rest}
    />
  );
}
export function FieldTitle(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <div
      data-slot="field-label"
      class={cn(
        'flex w-fit items-center gap-2 text-sm leading-snug font-medium group-data-[disabled=true]/field:opacity-50',
        props.class,
      )}
      {...rest}
    />
  );
}
export function FieldDescription(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <p
      data-slot="field-description"
      class={cn(
        'text-muted-foreground text-sm leading-normal font-normal group-has-data-[orientation=horizontal]/field:text-balance',
        'last:mt-0 nth-last-2:-mt-1 [[data-variant=legend]+&]:-mt-1.5',
        '[&>a:hover]:text-primary [&>a]:underline [&>a]:underline-offset-4',
        props.class,
      )}
      {...rest}
    />
  );
}
export function FieldSeparator(props: DivProps) {
  const rest = omit(props, 'children', 'class');
  return (
    <div
      {...rest}
      data-slot="field-separator"
      data-content={!!props.children}
      class={cn(
        'relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2',
        props.class,
      )}
    >
      <Separator class="absolute inset-0 top-1/2" />
      <Show when={props.children}>
        <span
          class="bg-background text-muted-foreground relative mx-auto block w-fit px-2"
          data-slot="field-separator-content"
        >
          {props.children}
        </span>
      </Show>
    </div>
  );
}
export function FieldError(props: DivProps & { errors?: Array<{ message?: string } | undefined> }) {
  const rest = omit(props, 'children', 'class', 'errors');
  const messages = () => {
    const errors = (props.errors ?? []).filter((e) => !!e?.message);
    const unique = [...new Map(errors.map((e) => [e!.message, e])).values()];
    return unique.map((e) => e!.message!);
  };
  return (
    <Show when={props.children || messages().length > 0}>
      <div
        {...rest}
        role="alert"
        data-slot="field-error"
        class={cn('text-destructive text-sm font-normal', props.class)}
      >
        <Show when={props.children} fallback={<Messages list={messages()} />}>
          {props.children}
        </Show>
      </div>
    </Show>
  );
}
function Messages(props: { list: string[] }) {
  return (
    <Show
      when={props.list.length === 1}
      fallback={
        <ul class="ml-4 flex list-disc flex-col gap-1">
          <For each={props.list}>{(m) => <li>{m}</li>}</For>
        </ul>
      }
    >
      {props.list[0]}
    </Show>
  );
}
