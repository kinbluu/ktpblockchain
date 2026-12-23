import { Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Portal } from '@solidjs/web';
import { cn } from '@/lib/utils';
import { buttonVariants } from './button';

export function AlertDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: JSX.Element;
}) {
  return (
    <Show when={props.open}>
      <Portal>
        <div
          data-slot="alert-dialog-overlay"
          class="fixed inset-0 z-50 bg-black/50"
          onClick={() => props.onOpenChange(false)}
        />
        <div
          role="alertdialog"
          aria-modal="true"
          data-slot="alert-dialog-content"
          class="bg-background fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg"
        >
          {props.children}
        </div>
      </Portal>
    </Show>
  );
}
export function AlertDialogContent(props: { class?: string; children?: JSX.Element }) {
  return <div class={cn('grid gap-4', props.class)}>{props.children}</div>;
}
export function AlertDialogHeader(props: { class?: string; children?: JSX.Element }) {
  return (
    <div class={cn('flex flex-col gap-2 text-center sm:text-left', props.class)}>
      {props.children}
    </div>
  );
}
export function AlertDialogFooter(props: { class?: string; children?: JSX.Element }) {
  return (
    <div class={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.class)}>
      {props.children}
    </div>
  );
}
export function AlertDialogTitle(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="alert-dialog-title" class={cn('text-lg font-semibold', props.class)}>
      {props.children}
    </div>
  );
}
export function AlertDialogDescription(props: { class?: string; children?: JSX.Element }) {
  return (
    <div
      data-slot="alert-dialog-description"
      class={cn('text-muted-foreground text-sm', props.class)}
    >
      {props.children}
    </div>
  );
}
export function AlertDialogCancel(props: {
  class?: string;
  children?: JSX.Element;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      class={cn(buttonVariants({ variant: 'outline' }), props.class)}
      onClick={() => props.onClick?.()}
    >
      {props.children}
    </button>
  );
}
export function AlertDialogAction(props: {
  class?: string;
  children?: JSX.Element;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      class={cn(buttonVariants(), props.class)}
      onClick={() => props.onClick?.()}
    >
      {props.children}
    </button>
  );
}
