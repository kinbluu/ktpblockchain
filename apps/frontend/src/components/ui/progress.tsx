import { cn } from '@/lib/utils';

export function Progress(props: { value?: number; class?: string }) {
  return (
    <div
      data-slot="progress"
      role="progressbar"
      class={cn('bg-primary/20 relative h-2 w-full overflow-hidden rounded-full', props.class)}
    >
      <div
        data-slot="progress-indicator"
        class="bg-primary h-full w-full flex-1 transition-all"
        style={{ transform: `translateX(-${100 - (props.value || 0)}%)` }}
      />
    </div>
  );
}
