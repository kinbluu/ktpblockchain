import { For, Show, createSignal, omit } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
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
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export type ButtonProps = Omit<JSX.ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'onClick'> &
  VariantProps<typeof buttonVariants> & {
    class?: string;
    className?: string;
    href?: string;
    children?: JSX.Element;
    type?: 'button' | 'submit' | 'reset';
    onClick?: (e: MouseEvent & { currentTarget: HTMLButtonElement }) => void;
  };

export function Button(props: ButtonProps) {
  const classes = () =>
    cn(
      buttonVariants({
        variant: props.variant,
        size: props.size,
        class: props.class ?? props.className,
      }),
    );
  const rest = omit(props, 'variant', 'size', 'class', 'className', 'href', 'ref');
  // Polymorphic: when `href` is set the same props render as an anchor.
  const anchorAttrs = rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>;

  return (
    <Show
      when={props.href}
      fallback={<button {...rest} class={classes()} type={props.type ?? 'button'} />}
    >
      <a {...anchorAttrs} href={props.href} class={classes()} />
    </Show>
  );
}

export function RippleButton(props: ButtonProps) {
  const classes = () =>
    cn(
      buttonVariants({
        variant: props.variant,
        size: props.size,
        class: props.class ?? props.className,
      }),
      'relative overflow-hidden transition-transform hover:scale-105 active:scale-95',
    );
  const [ripples, setRipples] = createSignal<{ id: number; x: number; y: number }[]>([]);

  const handleClick = (e: MouseEvent & { currentTarget: HTMLElement }) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ripple = { id: Date.now(), x: e.clientX - rect.left, y: e.clientY - rect.top };
    setRipples((r) => [...r, ripple]);
    setTimeout(() => setRipples((r) => r.filter((x) => x.id !== ripple.id)), 600);
    props.onClick?.(e as MouseEvent & { currentTarget: HTMLButtonElement });
  };
  const rest = omit(props, 'variant', 'size', 'class', 'className', 'href', 'onClick', 'ref');
  // Polymorphic: when `href` is set the same props render as an anchor.
  const anchorAttrs = rest as JSX.AnchorHTMLAttributes<HTMLAnchorElement>;

  const ripplesEl = () => (
    <For each={ripples()}>
      {(ripple) => (
        <span
          class="pointer-events-none absolute h-5 w-5 rounded-full bg-current opacity-50"
          style={{
            top: `${ripple.y - 10}px`,
            left: `${ripple.x - 10}px`,
            animation: 'ripple 0.6s ease-out forwards',
          }}
        />
      )}
    </For>
  );

  return (
    <Show
      when={props.href}
      fallback={
        <button {...rest} onClick={handleClick} class={classes()} type={props.type ?? 'button'}>
          {props.children}
          {ripplesEl()}
        </button>
      }
    >
      <a {...anchorAttrs} href={props.href} onClick={handleClick} class={classes()}>
        {props.children}
        {ripplesEl()}
      </a>
    </Show>
  );
}
