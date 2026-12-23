import { cn } from '@/lib/utils';

export default function ShimmerText(props: { text: string; class?: string }) {
  return (
    <div class="flex items-center justify-center overflow-hidden motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-5 duration-500">
      <span
        class={cn(
          'font-bold bg-linear-to-r from-foreground via-muted-foreground to-foreground bg-size-[200%_100%] bg-clip-text text-transparent motion-safe:animate-[shimmer_5s_linear_infinite]',
          props.class,
        )}
      >
        {props.text}
      </span>
    </div>
  );
}
