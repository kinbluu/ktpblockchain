import { Show } from 'solid-js';
import { Calendar as CalendarIcon } from 'lucide';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import { Icon } from '@/lib/icon';
import type { FormApi } from './form';

export function DatePickerField(props: {
  form: FormApi;
  name: string;
  label: string;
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
        <div
          aria-hidden="true"
          class={cn(
            'border-input dark:bg-input/30 border bg-transparent shadow-xs flex h-9 w-full items-center justify-start gap-2 rounded-md px-4 py-2 text-left text-sm font-normal transition-[color,box-shadow]',
            !value() && 'text-muted-foreground',
            error() && 'border-destructive',
          )}
        >
          <Icon icon={CalendarIcon} class="mr-2 h-4 w-4" />
          {value() ? value() : <span>{props.placeholder ?? 'Pilih Tanggal'}</span>}
        </div>
        <input
          id={props.name}
          name={props.name}
          type="date"
          value={value()}
          disabled={props.disabled}
          aria-invalid={error() ? 'true' : 'false'}
          onInput={(e) => props.form.setValue(props.name, e.currentTarget.value)}
          onBlur={() => props.form.blur(props.name)}
          class="absolute inset-0 h-full w-full cursor-pointer opacity-0"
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
