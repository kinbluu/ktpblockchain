import { For, Show, createSignal } from 'solid-js';
import { ChevronDown } from 'lucide';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { Icon } from '@/lib/icon';
import type { FormApi } from './form';

export function SelectField(props: {
  form: FormApi;
  name: string;
  label: string;
  data: { label: string; value: string }[];
  selectLabel?: string;
  description?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = createSignal(false);
  const value = () => String(props.form.values()[props.name] ?? '');
  const error = () => props.error || props.form.errors()[props.name];
  const selected = () => props.data.find((d) => d.value === value());
  const placeholder = () => props.placeholder || props.selectLabel || props.label;

  return (
    <Field data-invalid={!!error()} data-disabled={props.disabled}>
      <FieldLabel for={props.name}>
        {props.label}
        <Show when={props.required}>
          <span class="text-destructive ml-1">*</span>
        </Show>
      </FieldLabel>
      <div class="relative">
        <button
          type="button"
          id={props.name}
          disabled={props.disabled}
          aria-invalid={error() ? 'true' : 'false'}
          aria-expanded={open() ? 'true' : 'false'}
          onClick={() => setOpen(!open())}
          onBlur={() => props.form.blur(props.name)}
          class={cn(
            'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 flex h-9 w-full items-center justify-between gap-2 rounded-md border bg-transparent px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
            !selected() && 'text-muted-foreground',
            error() && 'border-destructive',
          )}
        >
          <span class="line-clamp-1 flex items-center gap-2">
            {selected()?.label ?? placeholder()}
          </span>
          <Icon icon={ChevronDown} class="size-4 opacity-50" />
        </button>
        <Show when={open()}>
          <div class="bg-popover text-popover-foreground absolute z-50 mt-1 max-h-60 w-full min-w-[8rem] overflow-y-auto rounded-md border p-1 shadow-md">
            <For each={props.data}>
              {(item) => (
                <button
                  type="button"
                  class="focus:bg-accent focus:text-accent-foreground hover:bg-accent relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-left text-sm outline-hidden select-none"
                  onClick={() => {
                    props.form.setValue(props.name, item.value);
                    setOpen(false);
                  }}
                >
                  {item.label}
                  <Show when={item.value === value()}>
                    <span class="absolute right-2 flex size-3.5 items-center justify-center">
                      ✓
                    </span>
                  </Show>
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>
      <Show when={props.description}>
        <FieldDescription id={`${props.name}-description`}>{props.description}</FieldDescription>
      </Show>
      <Show when={error()}>
        <FieldError id={`${props.name}-error`}>{error()}</FieldError>
      </Show>
    </Field>
  );
}
