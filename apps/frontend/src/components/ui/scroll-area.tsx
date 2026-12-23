import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

export function ScrollArea(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="scroll-area" class={cn('relative', props.class)}>
      <div
        data-slot="scroll-area-viewport"
        tabindex={0}
        class="size-full overflow-y-auto rounded-[inherit] [scrollbar-width:thin] [scrollbar-color:var(--border)_transparent] transition-[color,box-shadow] outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] focus-visible:outline-1"
      >
        {props.children}
      </div>
    </div>
  );
}
