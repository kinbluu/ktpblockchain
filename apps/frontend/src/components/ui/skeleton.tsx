import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

export function Skeleton(props: { class?: string; children?: JSX.Element }) {
  return <div data-slot="skeleton" class={cn('bg-accent animate-pulse rounded-md', props.class)} />;
}
