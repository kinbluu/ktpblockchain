import { Show, createContext, createEffect, createSignal, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Portal } from '@solidjs/web';
import { X } from 'lucide';
import { cn } from '@/lib/utils';
import { Icon } from '@/lib/icon';

type DialogCtx = { open: () => boolean; setOpen: (v: boolean) => void };
const DialogContext = createContext<DialogCtx>();

export function Dialog(props: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: JSX.Element;
}) {
  const [internal, setInternal] = createSignal(false);
  const open = () => props.open ?? internal();
  const setOpen = (v: boolean) => {
    setInternal(v);
    props.onOpenChange?.(v);
  };
  createEffect(
    () => open(),
    (o) => {
      if (!o || typeof window === 'undefined') return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    },
  );
  return <DialogContext value={{ open, setOpen }}>{props.children}</DialogContext>;
}

export function DialogContent(props: {
  class?: string;
  children?: JSX.Element;
  showCloseButton?: boolean;
}) {
  const ctx = useContext(DialogContext);
  return (
    <Show when={ctx.open()}>
      <Portal>
        <div
          data-slot="dialog-overlay"
          class="fixed inset-0 z-50 bg-black/50"
          onClick={() => ctx.setOpen(false)}
        />
        <div
          role="dialog"
          aria-modal="true"
          data-slot="dialog-content"
          class={cn(
            'bg-background fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg',
            props.class,
          )}
        >
          {props.children}
          <Show when={props.showCloseButton !== false}>
            <button
              type="button"
              data-slot="dialog-close"
              onClick={() => ctx.setOpen(false)}
              class="ring-offset-background focus:ring-ring hover:bg-accent hover:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none"
            >
              <Icon icon={X} class="size-4" />
              <span class="sr-only">Close</span>
            </button>
          </Show>
        </div>
      </Portal>
    </Show>
  );
}

export function DialogHeader(props: { class?: string; children?: JSX.Element }) {
  return (
    <div class={cn('flex flex-col gap-2 text-center sm:text-left', props.class)}>
      {props.children}
    </div>
  );
}
export function DialogFooter(props: { class?: string; children?: JSX.Element }) {
  return (
    <div class={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.class)}>
      {props.children}
    </div>
  );
}
export function DialogTitle(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="dialog-title" class={cn('text-lg leading-none font-semibold', props.class)}>
      {props.children}
    </div>
  );
}
export function DialogDescription(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="dialog-description" class={cn('text-muted-foreground text-sm', props.class)}>
      {props.children}
    </div>
  );
}
