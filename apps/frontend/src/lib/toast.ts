import { createSignal } from 'solid-js';

export type ToastKind = 'success' | 'error' | 'info' | 'message';
export type ToastItem = { id: number; kind: ToastKind; message: string };

const [toasts, setToasts] = createSignal<ToastItem[]>([]);
export { toasts };

let seq = 0;
function push(kind: ToastKind, message: string) {
  const id = ++seq;
  setToasts((t) => [...t, { id, kind, message }]);
  setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
}

export const toast = Object.assign(
  (message: string) => push('message', message),
  {
    success: (message: string) => push('success', message),
    error: (message: string) => push('error', message),
    info: (message: string) => push('info', message),
  },
);
