import { For } from 'solid-js';
import { Dynamic, type JSX } from '@solidjs/web';
import type { IconNode } from 'lucide';

export function Icon(props: { icon: IconNode; class?: JSX.ClassValue }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class={props.class}
      aria-hidden="true"
    >
      <For each={props.icon}>{(node) => <Dynamic component={node[0]} {...node[1]} />}</For>
    </svg>
  );
}
