import { createContext, createMemo, createUniqueId, omit, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

const RadioName = createContext<(() => string) | undefined>();

export function RadioGroup(
  props: JSX.HTMLAttributes<HTMLDivElement> & { name?: string; children?: JSX.Element },
) {
  const rest = omit(props, 'class', 'name');
  const id = createUniqueId();
  const name = createMemo(() => props.name ?? id);
  return (
    <RadioName value={name}>
      <div
        role="radiogroup"
        data-slot="radio-group"
        class={cn('grid gap-3', props.class)}
        {...rest}
      />
    </RadioName>
  );
}

export function RadioGroupItem(
  props: Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
    onCheckedChange?: (checked: boolean) => void;
  },
) {
  const name = useContext(RadioName);
  const rest = omit(props, 'class', 'name', 'onCheckedChange');
  return (
    <input
      {...rest}
      type="radio"
      data-slot="radio-group-item"
      name={props.name ?? name?.()}
      onChange={(e) => props.onCheckedChange?.(e.currentTarget.checked)}
      class={cn(
        'border-input text-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:bg-input/30 aspect-square size-4 shrink-0 appearance-none rounded-full border shadow-xs transition-[color,box-shadow] outline-none checked:bg-radial checked:from-current checked:from-[4px] checked:to-transparent checked:to-[4px] focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto',
        props.class,
      )}
    />
  );
}
