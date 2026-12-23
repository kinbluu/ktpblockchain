import { Show } from 'solid-js';
import { Input } from '@/components/ui/input';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { cn } from '@/lib/utils';
import type { FormApi } from './form';

export interface TextFieldProps {
  form: FormApi;
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
  description?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  className?: string;
  maxLength?: number;
  onBlur?: () => void;
}

export function TextField(props: TextFieldProps) {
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
      <Input
        id={props.name}
        name={props.name}
        type={props.type ?? 'text'}
        value={value()}
        onInput={(e) => props.form.setValue(props.name, e.currentTarget.value)}
        onBlur={() => {
          props.form.blur(props.name);
          props.onBlur?.();
        }}
        placeholder={props.placeholder}
        disabled={props.disabled}
        readonly={props.readOnly}
        maxlength={props.maxLength}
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
