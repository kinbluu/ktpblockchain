import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

export function Avatar(props: { class?: string; children?: JSX.Element }) {
  return (
    <span class={cn('relative flex size-8 shrink-0 overflow-hidden rounded-full', props.class)}>
      {props.children}
    </span>
  );
}
export function AvatarImage(props: { class?: string; src?: string; alt?: string }) {
  return <img src={props.src} alt={props.alt} class={cn('aspect-square size-full', props.class)} />;
}
export function AvatarFallback(props: { class?: string; children?: JSX.Element }) {
  return (
    <span
      class={cn('bg-muted flex size-full items-center justify-center rounded-full', props.class)}
    >
      {props.children}
    </span>
  );
}
