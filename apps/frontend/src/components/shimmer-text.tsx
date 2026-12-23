import { cn } from '@/lib/utils';

export default function ShimmerText(props: { text: string; class?: string }) {
  return (
    <div class="flex items-center justify-center overflow-hidden motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-5 duration-500">
      <h1
        class={cn(
          'text-3xl font-bold bg-linear-to-r from-neutral-950 via-neutral-400 to-neutral-950 dark:from-white dark:via-neutral-600 dark:to-white bg-size-[200%_100%] bg-clip-text text-transparent motion-safe:animate-[shimmer_2.5s_linear_infinite]',
          props.class,
        )}
      >
        {props.text}
      </h1>
    </div>
  );
}
