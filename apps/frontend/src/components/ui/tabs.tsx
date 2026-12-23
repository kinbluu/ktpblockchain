import {
  Show,
  createContext,
  createEffect,
  createSignal,
  createUniqueId,
  onSettled,
  useContext,
} from 'solid-js';
import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

type TabsCtx = { id: string; value: () => string; setValue: (v: string) => void };
const TabsContext = createContext<TabsCtx>();

export function Tabs(props: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  class?: string;
  children?: JSX.Element;
}) {
  const id = createUniqueId();
  const [internal, setInternal] = createSignal<string | undefined>(undefined);
  const value = () => props.value ?? internal() ?? props.defaultValue ?? '';
  const setValue = (v: string) => {
    if (props.value === undefined) setInternal(v);
    props.onValueChange?.(v);
  };
  return (
    <TabsContext value={{ id, value, setValue }}>
      <div data-slot="tabs" class={cn('flex flex-col gap-2', props.class)}>
        {props.children}
      </div>
    </TabsContext>
  );
}

export function TabsList(props: { class?: string; children?: JSX.Element }) {
  const ctx = useContext(TabsContext);
  let list!: HTMLDivElement;
  let highlight!: HTMLSpanElement;
  createEffect(ctx.value, () => {
    const tab = list.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (!tab) return;
    const position = () => {
      highlight.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop}px)`;
      highlight.style.width = `${tab.offsetWidth}px`;
      highlight.style.height = `${tab.offsetHeight}px`;
    };
    position();
    const observer = new ResizeObserver(position);
    observer.observe(tab);
    observer.observe(list);
    return () => observer.disconnect();
  });
  function navigate(event: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:enabled'));
    const index = tabs.findIndex((tab) => tab === event.target);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    let next = (index + step + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    tabs[next]?.focus();
    if (next !== index) tabs[next]?.click();
  }
  return (
    <div
      ref={(element) => {
        list = element;
      }}
      onKeyDown={navigate}
      role="tablist"
      data-slot="tabs-list"
      class={cn(
        'relative bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        props.class,
      )}
    >
      <span
        ref={(element) => {
          highlight = element;
        }}
        aria-hidden="true"
        class="pointer-events-none absolute left-0 top-0 rounded-md border border-transparent bg-background shadow-sm dark:border-input dark:bg-input/30 motion-safe:transition-[transform,width,height] motion-safe:duration-500 motion-safe:ease-out"
      />
      {props.children}
    </div>
  );
}

export function TabsTrigger(props: {
  value: string;
  disabled?: boolean;
  class?: string;
  children?: JSX.Element;
}) {
  const ctx = useContext(TabsContext);
  return (
    <button
      type="button"
      role="tab"
      id={`${ctx.id}-tab-${props.value}`}
      aria-controls={`${ctx.id}-panel-${props.value}`}
      aria-selected={ctx.value() === props.value ? 'true' : 'false'}
      tabindex={ctx.value() === props.value ? 0 : -1}
      data-slot="tabs-trigger"
      data-state={ctx.value() === props.value ? 'active' : 'inactive'}
      disabled={props.disabled}
      onClick={() => ctx.setValue(props.value)}
      class={cn(
        "relative data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md w-full px-2 py-1 text-sm font-medium whitespace-nowrap motion-safe:transition-colors duration-500 ease-in-out focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        props.class,
      )}
    >
      {props.children}
    </button>
  );
}

export function TabsContents(props: { children?: JSX.Element }) {
  let container!: HTMLDivElement;
  let content!: HTMLDivElement;
  onSettled(() => {
    const observer = new ResizeObserver(() => {
      container.style.height = `${content.offsetHeight}px`;
    });
    observer.observe(content);
    return () => observer.disconnect();
  });
  return (
    <div
      ref={(element) => {
        container = element;
      }}
      data-slot="tabs-contents"
      class="overflow-hidden motion-safe:transition-[height] motion-safe:duration-500 motion-safe:ease-out"
    >
      <div
        ref={(element) => {
          content = element;
        }}
        class="flow-root"
      >
        {props.children}
      </div>
    </div>
  );
}

export function TabsContent(props: { value: string; class?: string; children?: JSX.Element }) {
  const ctx = useContext(TabsContext);
  return (
    <div
      id={`${ctx.id}-panel-${props.value}`}
      aria-labelledby={`${ctx.id}-tab-${props.value}`}
      role="tabpanel"
      tabindex={0}
      hidden={ctx.value() !== props.value}
      data-slot="tabs-content"
      class={cn(
        'flex-1 outline-none motion-safe:animate-in motion-safe:fade-in motion-safe:blur-in-sm duration-500 ease-in-out',
        props.class,
      )}
    >
      <Show when={ctx.value() === props.value}>{props.children}</Show>
    </div>
  );
}
