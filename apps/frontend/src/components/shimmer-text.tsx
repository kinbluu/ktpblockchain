import { cn } from '@/lib/utils';

export default function ShimmerText(props: { text: string; class?: string }) {
  return (
    <div class="flex items-center justify-center">
      <h1
        class={cn(
          'text-3xl font-bold bg-linear-to-r from-neutral-950 via-neutral-400 to-neutral-950 dark:from-white dark:via-neutral-600 dark:to-white bg-clip-text text-transparent',
          props.class,
        )}
        style={{ 'background-size': '200% 100%', animation: 'shimmer 2.5s linear infinite' }}
      >
        {props.text}
      </h1>
    </div>
  );
}
