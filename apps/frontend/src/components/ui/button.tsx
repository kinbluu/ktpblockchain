import { For, Show, createSignal, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      animated: { true: 'motion-safe:hover:scale-105 motion-safe:active:scale-95' },
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        accent: 'bg-accent text-accent-foreground hover:bg-accent/90',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60',
        outline:
          'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost: 'hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 has-[>svg]:px-3',
        sm: 'h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-10 rounded-md px-6 has-[>svg]:px-4',
        icon: 'size-9',
        'icon-sm': 'size-8',
        'icon-lg': 'size-10',
      },
    },
    compoundVariants: [
      {
        animated: true,
        variant: ['default', 'accent', 'destructive', 'secondary'],
        class: 'shadow-xs',
      },
    ],
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

type ButtonProps = JSX.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { class?: string; href?: string };

export function Button(props: ButtonProps) {
  const rest = omit(props, 'variant', 'size', 'animated', 'class', 'href', 'type');
  const classes = () =>
    cn(
      buttonVariants({
        variant: props.variant,
        size: props.size,
        animated: props.animated,
        class: props.class,
      }),
    );
  return (
    <Show
      when={props.href}
      fallback={<button {...rest} class={classes()} type={props.type ?? 'button'} />}
    >
      <a href={props.href} class={classes()}>
        {props.children}
      </a>
    </Show>
  );
}

export function RippleButton(
  props: Pick<ButtonProps, 'class' | 'variant' | 'children'> & { href: string },
) {
  const [ripples, setRipples] = createSignal<{ x: number; y: number }[]>([]);
  return (
    <a
      href={props.href}
      class={cn(
        buttonVariants({ animated: true, variant: props.variant }),
        'relative overflow-hidden',
        props.class,
      )}
      onPointerDown={(event) => {
        if (event.button !== 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
          return;
        const rect = event.currentTarget.getBoundingClientRect();
        const ripple = { x: event.clientX - rect.left, y: event.clientY - rect.top };
        setRipples((items) => [...items, ripple]);
      }}
    >
      {props.children}
      <For each={ripples()}>
        {(ripple) => (
          <span
            class="pointer-events-none absolute size-5 rounded-full bg-primary-foreground animate-[ripple_0.6s_ease-out_forwards]"
            style={{ top: `${ripple.y - 10}px`, left: `${ripple.x - 10}px` }}
            onAnimationEnd={() => setRipples((items) => items.filter((item) => item !== ripple))}
          />
        )}
      </For>
    </a>
  );
}
