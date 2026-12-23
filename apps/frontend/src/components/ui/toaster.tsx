import { For, Show } from 'solid-js';
import { CircleAlert, CircleCheck, Info } from 'lucide';
import { toasts } from '@/lib/toast';
import { Icon } from '@/lib/icon';

const styles = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
  message: 'bg-card border-border text-foreground',
};

export function Toaster() {
  return (
    <div class="pointer-events-none fixed top-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4">
      <For each={toasts()}>
        {(t) => (
          <div
            class={`pointer-events-auto flex items-center gap-2 rounded-lg border px-4 py-3 text-sm shadow-lg ${styles[t.kind]}`}
          >
            <Show when={t.kind === 'success'}>
              <Icon icon={CircleCheck} class="size-4 shrink-0" />
            </Show>
            <Show when={t.kind === 'error'}>
              <Icon icon={CircleAlert} class="size-4 shrink-0" />
            </Show>
            <Show when={t.kind === 'info'}>
              <Icon icon={Info} class="size-4 shrink-0" />
            </Show>
            <span>{t.message}</span>
          </div>
        )}
      </For>
    </div>
  );
}
