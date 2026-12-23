import { omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Icon } from '@/lib/icon';
import { Check } from 'lucide';
import { cn } from '@/lib/utils';

export function Checkbox(
  props: Omit<JSX.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> & {
    onCheckedChange?: (checked: boolean) => void;
  },
) {
  const rest = omit(props, 'class', 'onCheckedChange');
  return (
    <span data-slot="checkbox" class="relative inline-grid size-4 shrink-0">
      <input
        {...rest}
        type="checkbox"
        data-state={
          props.checked === undefined ? undefined : props.checked ? 'checked' : 'unchecked'
        }
        onChange={(e) => props.onCheckedChange?.(e.currentTarget.checked)}
        class={cn(
          'peer border-input dark:bg-input/30 checked:bg-primary dark:checked:bg-primary checked:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 appearance-none rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto',
          props.class,
        )}
      />
      <span
        data-slot="checkbox-indicator"
        class="pointer-events-none absolute inset-0 hidden place-content-center text-primary-foreground peer-checked:grid peer-disabled:opacity-50 forced-colors:invisible"
      >
        <Icon icon={Check} class="size-3.5" />
      </span>
    </span>
  );
}
