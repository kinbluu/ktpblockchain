import { Show } from 'solid-js';
import { Calendar as CalendarIcon } from 'lucide';
import { buttonVariants } from '@/components/ui/button';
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
      <div
        class={cn(
          buttonVariants({ variant: 'outline' }),
          'relative w-full justify-start text-left font-normal has-focus-visible:border-ring has-focus-visible:ring-ring/50 has-focus-visible:ring-[3px]',
          !value() && 'text-muted-foreground',
          error() &&
            'border-destructive has-focus-visible:ring-destructive/20 dark:has-focus-visible:ring-destructive/40',
          props.disabled && 'pointer-events-none opacity-50',
        )}
      >
        <Icon icon={CalendarIcon} class="mr-2 size-4" />
        <input
          id={props.name}
          name={props.name}
          type="date"
          value={value()}
          disabled={props.disabled}
          aria-invalid={error() ? 'true' : 'false'}
          aria-required={props.required ? 'true' : undefined}
          aria-describedby={
            cn(
              props.description && `${props.name}-description`,
              error() && `${props.name}-error`,
            ) || undefined
          }
          onInput={(e) => props.form.setValue(props.name, e.currentTarget.value)}
          onBlur={() => props.form.blur(props.name)}
          class="peer absolute inset-0 h-full w-full cursor-pointer bg-transparent pl-11 pr-3 opacity-0 outline-none focus-visible:opacity-100 focus-visible:text-foreground [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
        />
        <span aria-hidden="true" class="peer-focus-visible:invisible">
          {value() || props.placeholder || 'Pilih Tanggal'}
        </span>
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
