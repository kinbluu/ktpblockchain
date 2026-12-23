import { Show } from 'solid-js';
import { Textarea } from '@/components/ui/textarea';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import type { FormApi } from './form';

export function TextareaField(props: {
  form: FormApi;
  name: string;
  label: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
}) {
  const value = () => String(props.form.values()[props.name] ?? '');
  const error = () => props.error || props.form.errors()[props.name];

  return (
    <Field data-invalid={!!error()} data-disabled={props.disabled} data-readonly={props.readOnly}>
      <FieldLabel for={props.name}>
        {props.label}
        <Show when={props.required}>
          <span class="text-destructive ml-1">*</span>
        </Show>
      </FieldLabel>
      <Textarea
        id={props.name}
        name={props.name}
        value={value()}
        onInput={(e) => props.form.setValue(props.name, e.currentTarget.value)}
        onBlur={() => props.form.blur(props.name)}
        placeholder={props.placeholder}
        disabled={props.disabled}
        readonly={props.readOnly}
        aria-invalid={error() ? 'true' : 'false'}
        aria-describedby={
          cn(props.description && `${props.name}-description`, error() && `${props.name}-error`) ||
          undefined
        }
        aria-required={props.required ? 'true' : undefined}
        autocomplete="off"
        class={cn(error() && 'border-destructive', props.className)}
      />
      <Show when={props.description}>
        <FieldDescription id={`${props.name}-description`}>{props.description}</FieldDescription>
      </Show>
      <Show when={error()}>
        <FieldError id={`${props.name}-error`}>{error()}</FieldError>
      </Show>
    </Field>
  );
}
