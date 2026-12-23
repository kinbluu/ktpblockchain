import {
  Show,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  useContext,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Portal } from '@solidjs/web';
import { X } from 'lucide';
import { cn } from '@/lib/utils';
import { Icon } from '@/lib/icon';

type DialogCtx = { id: string; open: () => boolean; setOpen: (v: boolean) => void };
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
  const id = createUniqueId();
  return <DialogContext value={{ id, open, setOpen }}>{props.children}</DialogContext>;
}

export function DialogContent(props: {
  class?: string;
  children?: JSX.Element;
  showCloseButton?: boolean;
  role?: 'dialog' | 'alertdialog';
}) {
  const ctx = useContext(DialogContext);
  let dialog!: HTMLDialogElement;
  createEffect(ctx.open, (open) => {
    if (!open) return;
    dialog.showModal();
    return () => dialog.close();
  });
  return (
    <Portal>
      <dialog
        ref={(element) => {
          dialog = element;
        }}
        role={props.role ?? 'dialog'}
        aria-modal="true"
        aria-labelledby={`${ctx.id}-title`}
        aria-describedby={`${ctx.id}-description`}
        data-slot={props.role === 'alertdialog' ? 'alert-dialog-content' : 'dialog-content'}
        class={cn(
          'bg-background text-foreground fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-4 rounded-lg border p-6 shadow-lg open:grid sm:max-w-lg',
          props.class,
        )}
        onCancel={(event) => {
          event.preventDefault();
          ctx.setOpen(false);
        }}
        onClick={(event) => {
          if (props.role === 'alertdialog' || event.target !== dialog) return;
          const { left, right, top, bottom } = dialog.getBoundingClientRect();
          const { clientX: x, clientY: y } = event;
          if (x < left || x > right || y < top || y > bottom) ctx.setOpen(false);
        }}
      >
        {props.children}
        <Show when={props.showCloseButton !== false}>
          <button
            type="button"
            data-slot="dialog-close"
            onClick={() => ctx.setOpen(false)}
            class="ring-offset-background focus:ring-ring absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none"
          >
            <Icon icon={X} class="size-4" />
            <span class="sr-only">Close</span>
          </button>
        </Show>
      </dialog>
    </Portal>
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
  const ctx = useContext(DialogContext);
  return (
    <h2
      id={`${ctx.id}-title`}
      data-slot="dialog-title"
      class={cn('text-lg leading-none font-semibold', props.class)}
    >
      {props.children}
    </h2>
  );
}
export function DialogDescription(props: { class?: string; children?: JSX.Element }) {
  const ctx = useContext(DialogContext);
  return (
    <div
      id={`${ctx.id}-description`}
      data-slot="dialog-description"
      class={cn('text-muted-foreground text-sm', props.class)}
    >
      {props.children}
    </div>
  );
}
