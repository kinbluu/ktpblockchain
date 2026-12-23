import { For, Show } from 'solid-js';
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
  const value = () => String(props.form.values()[props.name] ?? '');
  const error = () => props.error || props.form.errors()[props.name];

  return (
    <Field data-invalid={!!error()} data-disabled={props.disabled}>
      <FieldLabel for={props.name}>
        {props.label}
        <Show when={props.required}>
          <span class="text-destructive ml-1">*</span>
        </Show>
      </FieldLabel>
      <div class="relative">
        <select
          data-slot="select-trigger"
          name={props.name}
          id={props.name}
          disabled={props.disabled}
          aria-invalid={error() ? 'true' : 'false'}
          aria-required={props.required ? 'true' : undefined}
          aria-describedby={
            cn(
              props.description && `${props.name}-description`,
              error() && `${props.name}-error`,
            ) || undefined
          }
          onChange={(e) => props.form.setValue(props.name, e.currentTarget.value)}
          onBlur={() => props.form.blur(props.name)}
          class={cn(
            'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 dark:hover:bg-input/50 h-9 w-full appearance-none rounded-md border bg-transparent pl-3 pr-9 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
            !value() && 'text-muted-foreground',
          )}
        >
          <option value="" disabled hidden selected={!value()}>
            {props.placeholder || props.selectLabel || props.label}
          </option>
          <For each={props.data}>
            {(item) => (
              <option
                class="bg-popover text-popover-foreground"
                value={item.value}
                selected={item.value === value()}
              >
                {item.label}
              </option>
            )}
          </For>
        </select>
        <Icon
          icon={ChevronDown}
          class="text-muted-foreground pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 opacity-50"
        />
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
