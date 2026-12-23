import type { JSX } from '@solidjs/web';
import { cva, type VariantProps } from 'class-variance-authority';
import { omit } from 'solid-js';
import { cn } from '@/lib/utils';

const alertVariants = cva(
  'relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 gap-y-0.5 items-start [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current',
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground',
        destructive:
          'text-destructive bg-card [&>svg]:text-current *:data-[slot=alert-description]:text-destructive/90',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

type DivProps = JSX.HTMLAttributes<HTMLDivElement> & { class?: string; children?: JSX.Element };

export function Alert(props: DivProps & VariantProps<typeof alertVariants>) {
  const rest = omit(props, 'variant', 'class');
  return (
    <div
      role="alert"
      data-slot="alert"
      class={cn(alertVariants({ variant: props.variant }), props.class)}
      {...rest}
    />
  );
}
export function AlertTitle(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <div
      data-slot="alert-title"
      class={cn('col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight', props.class)}
      {...rest}
    />
  );
}
export function AlertDescription(props: DivProps) {
  const rest = omit(props, 'class');
  return (
    <div
      data-slot="alert-description"
      class={cn(
        'text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed',
        props.class,
      )}
      {...rest}
    />
  );
}
