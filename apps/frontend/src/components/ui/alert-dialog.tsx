import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Dialog, DialogContent, DialogTitle } from './dialog';
export {
  DialogHeader as AlertDialogHeader,
  DialogFooter as AlertDialogFooter,
  DialogDescription as AlertDialogDescription,
} from './dialog';

export function AlertDialog(props: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: JSX.Element;
}) {
  return <Dialog {...props} />;
}
export function AlertDialogContent(props: { class?: string; children?: JSX.Element }) {
  return <DialogContent role="alertdialog" showCloseButton={false} {...props} />;
}
export function AlertDialogTitle(props: { class?: string; children?: JSX.Element }) {
  return <DialogTitle class={cn('leading-normal', props.class)}>{props.children}</DialogTitle>;
}
export function AlertDialogCancel(props: {
  class?: string;
  children?: JSX.Element;
  onClick?: () => void;
}) {
  return <Button type="button" variant="outline" {...props} />;
}
export function AlertDialogAction(props: {
  class?: string;
  children?: JSX.Element;
  onClick?: () => void;
}) {
  return <Button type="button" {...props} />;
}
