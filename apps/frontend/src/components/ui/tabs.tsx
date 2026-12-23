import { Show, createContext, createSignal, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { cn } from '@/lib/utils';

type TabsCtx = { value: () => string; setValue: (v: string) => void };
const TabsContext = createContext<TabsCtx>();

export function Tabs(props: {
  defaultValue?: string;
  value?: string;
  onValueChange?: (v: string) => void;
  class?: string;
  children?: JSX.Element;
}) {
  const [internal, setInternal] = createSignal(props.defaultValue ?? '');
  const value = () => props.value ?? internal();
  const setValue = (v: string) => {
    if (props.value === undefined) setInternal(v);
    props.onValueChange?.(v);
  };
  return (
    <TabsContext value={{ value, setValue }}>
      <div data-slot="tabs" class={cn('flex flex-col gap-2', props.class)}>
        {props.children}
      </div>
    </TabsContext>
  );
}

export function TabsList(props: { class?: string; children?: JSX.Element }) {
  return (
    <div
      role="tablist"
      data-slot="tabs-list"
      class={cn(
        'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        props.class,
      )}
    >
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
      data-slot="tabs-trigger"
      data-state={ctx.value() === props.value ? 'active' : 'inactive'}
      disabled={props.disabled}
      onClick={() => ctx.setValue(props.value)}
      class={cn(
        'data-[state=active]:bg-background data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring text-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm',
        props.class,
      )}
    >
      {props.children}
    </button>
  );
}

export function TabsContents(props: { children?: JSX.Element }) {
  return <div>{props.children}</div>;
}

export function TabsContent(props: { value: string; class?: string; children?: JSX.Element }) {
  const ctx = useContext(TabsContext);
  return (
    <Show when={ctx.value() === props.value}>
      <div role="tabpanel" data-slot="tabs-content" class={cn('flex-1 outline-none', props.class)}>
        {props.children}
      </div>
    </Show>
  );
}
