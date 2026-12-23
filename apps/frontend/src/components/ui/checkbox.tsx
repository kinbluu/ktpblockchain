import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Icon } from '@/lib/icon';
import { Check } from 'lucide';
import { cn } from '@/lib/utils';

export function Checkbox(props: {
  id?: string;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  onBlur?: () => void;
  disabled?: boolean;
  class?: string;
  'aria-invalid'?: 'true' | 'false';
  'aria-required'?: 'true' | 'false';
  children?: JSX.Element;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      id={props.id}
      aria-checked={props.checked ? 'true' : 'false'}
      data-state={props.checked ? 'checked' : 'unchecked'}
      disabled={props.disabled}
      onClick={() => props.onCheckedChange?.(!props.checked)}
      onBlur={() => props.onBlur?.()}
      class={cn(
        'peer border-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )}
    >
      <Show when={props.checked}>
        <span
          data-slot="checkbox-indicator"
          class="grid place-content-center text-current transition-none"
        >
          <Icon icon={Check} class="size-3.5" />
        </span>
      </Show>
    </button>
  );
}
