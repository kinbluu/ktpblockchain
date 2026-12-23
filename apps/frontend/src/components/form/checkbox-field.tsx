import { Show } from 'solid-js';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@/components/ui/field';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import type { FormApi } from './form';

export function CheckboxField(props: {
  form: FormApi;
  name: string;
  label: string;
  description?: string;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}) {
  const checked = () => Boolean(props.form.values()[props.name]);
  const error = () => props.error || props.form.errors()[props.name];

  return (
    <Field data-invalid={!!error()} data-disabled={props.disabled}>
      <div class="flex items-start gap-2">
        <Checkbox
          id={props.name}
          name={props.name}
          checked={checked()}
          onCheckedChange={(c) => props.form.setValue(props.name, c)}
          onBlur={() => props.form.blur(props.name)}
          disabled={props.disabled}
          aria-invalid={error() ? 'true' : 'false'}
          aria-describedby={
            cn(
              props.description && `${props.name}-description`,
              error() && `${props.name}-error`,
            ) || undefined
          }
          aria-required={props.required ? 'true' : undefined}
          class={cn(error() && 'border-destructive')}
        />
        <FieldContent>
          <FieldLabel for={props.name}>
            {props.label}
            <Show when={props.required}>
              <span class="text-destructive ml-1">*</span>
            </Show>
          </FieldLabel>
          <Show when={props.description}>
            <FieldDescription id={`${props.name}-description`}>
              {props.description}
            </FieldDescription>
          </Show>
        </FieldContent>
      </div>
      <Show when={error()}>
        <FieldError id={`${props.name}-error`}>{error()}</FieldError>
      </Show>
    </Field>
  );
}
