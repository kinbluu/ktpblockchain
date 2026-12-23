import { cn } from '@/lib/utils';
import type { JSX } from '@solidjs/web';

export function RadioGroup(
  props: JSX.HTMLAttributes<HTMLDivElement> & { class?: string; children?: JSX.Element },
) {
  return <div data-slot="radio-group" class={cn('grid gap-3', props.class)} />;
}
export function RadioGroupItem(props: {
  class?: string;
  checked?: boolean;
  onCheckedChange?: (b: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={props.checked ? 'true' : 'false'}
      onClick={() => props.onCheckedChange?.(true)}
      class={cn(
        'border-input text-primary focus-visible:border-ring focus-visible:ring-ring/50 aspect-square size-4 shrink-0 rounded-full border shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
        props.class,
      )}
    >
      {props.checked && <span class="bg-primary block size-2 rounded-full" />}
    </button>
  );
}
