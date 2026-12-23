import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

export function ScrollArea(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="scroll-area" class={cn('relative overflow-y-auto', props.class)}>
      <div data-slot="scroll-area-viewport" class="size-full rounded-[inherit]">
        {props.children}
      </div>
    </div>
  );
}
