import { Show, createContext, createSignal, onSettled, useContext } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { PanelLeft } from 'lucide';
import { Button } from '@/components/ui/button';
import { Icon } from '@/lib/icon';
import { cn } from '@/lib/utils';

type SidebarCtx = {
  state: () => 'expanded' | 'collapsed';
  open: () => boolean;
  setOpen: (open: boolean) => void;
  openMobile: () => boolean;
  setOpenMobile: (open: boolean) => void;
  isMobile: () => boolean;
  toggleSidebar: () => void;
};

const SidebarContext = createContext<SidebarCtx>();

export function SidebarProvider(props: { children?: JSX.Element }) {
  const [open, setOpen] = createSignal(true);
  const [openMobile, setOpenMobile] = createSignal(false);
  const [isMobile, setIsMobile] = createSignal(false);

  onSettled(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(max-width: 767px)');
    const onChange = () => setIsMobile(mql.matches);
    mql.addEventListener('change', onChange);
    onChange();
    return () => mql.removeEventListener('change', onChange);
  });

  const toggleSidebar = () => {
    if (isMobile()) setOpenMobile(!openMobile());
    else setOpen(!open());
  };

  return (
    <SidebarContext
      value={{
        state: () => (open() ? 'expanded' : 'collapsed'),
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        isMobile,
        toggleSidebar,
      }}
    >
      <div class="group/sidebar-wrapper flex min-h-svh w-full">{props.children}</div>
    </SidebarContext>
  );
}

export function useSidebar() {
  return useContext(SidebarContext);
}

export function Sidebar(props: { class?: string; children?: JSX.Element }) {
  const ctx = useSidebar();
  const width = () => (ctx.state() === 'collapsed' ? '3rem' : '16rem');

  const content = (
    <div class="bg-sidebar text-sidebar-foreground flex h-full w-full flex-col">
      {props.children}
    </div>
  );

  return (
    <>
      <div
        class="relative hidden md:block transition-[width] duration-300"
        style={{ width: width() }}
      />
      <div
        data-slot="sidebar"
        data-state={ctx.state()}
        data-collapsible={ctx.state() === 'collapsed' ? 'icon' : ''}
        class={cn(
          'fixed inset-y-0 left-0 z-10 hidden h-svh border-r transition-[width] duration-300 md:flex',
          props.class,
        )}
        style={{ width: width() }}
      >
        {content}
      </div>

      <Show when={ctx.isMobile() && ctx.openMobile()}>
        <div
          class="fixed inset-0 z-50 bg-black/50 md:hidden"
          onClick={() => ctx.setOpenMobile(false)}
        />
        <div
          data-slot="sidebar"
          class="bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-50 flex h-svh w-[18rem] flex-col md:hidden"
        >
          {props.children}
        </div>
      </Show>
    </>
  );
}

export function SidebarInset(props: { class?: string; children?: JSX.Element }) {
  return (
    <main class={cn('bg-background relative flex w-full min-w-0 flex-1 flex-col', props.class)}>
      {props.children}
    </main>
  );
}

export function SidebarHeader(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="sidebar-header" class={cn('flex flex-col gap-2 p-2', props.class)}>
      {props.children}
    </div>
  );
}
export function SidebarFooter(props: { class?: string; children?: JSX.Element }) {
  return (
    <div data-slot="sidebar-footer" class={cn('flex flex-col gap-2 p-2', props.class)}>
      {props.children}
    </div>
  );
}
export function SidebarContent(props: { class?: string; children?: JSX.Element }) {
  return (
    <div
      data-slot="sidebar-content"
      class={cn(
        'flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden',
        props.class,
      )}
    >
      {props.children}
    </div>
  );
}
export function SidebarGroup(props: { class?: string; children?: JSX.Element }) {
  return (
    <div
      data-slot="sidebar-group"
      class={cn('relative flex w-full min-w-0 flex-col p-2', props.class)}
    >
      {props.children}
    </div>
  );
}
export function SidebarGroupLabel(props: { class?: string; children?: JSX.Element }) {
  return (
    <div
      class={cn(
        'text-sidebar-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center rounded-md px-2 text-xs font-medium outline-hidden transition-[margin,opacity] duration-300 ease-linear [&>svg]:size-4 [&>svg]:shrink-0',
        props.class,
      )}
    >
      {props.children}
    </div>
  );
}
export function SidebarMenu(props: { class?: string; children?: JSX.Element }) {
  return (
    <ul data-slot="sidebar-menu" class={cn('flex w-full min-w-0 flex-col gap-1', props.class)}>
      {props.children}
    </ul>
  );
}
export function SidebarMenuItem(props: { class?: string; children?: JSX.Element }) {
  return (
    <li data-slot="sidebar-menu-item" class={cn('group/menu-item relative', props.class)}>
      {props.children}
    </li>
  );
}
export function SidebarMenuButton(props: {
  class?: string;
  size?: 'default' | 'sm' | 'lg';
  href?: string;
  isActive?: boolean;
  children?: JSX.Element;
  onClick?: () => void;
}) {
  const classes = () =>
    cn(
      'peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground [&>svg]:size-4 [&>svg]:shrink-0',
      props.size === 'lg' ? 'h-12' : props.size === 'sm' ? 'h-7 text-xs' : 'h-8',
      props.class,
    );
  return (
    <Show
      when={props.href}
      fallback={
        <button
          type="button"
          data-active={props.isActive}
          class={classes()}
          onClick={() => props.onClick?.()}
        >
          {props.children}
        </button>
      }
    >
      <a
        href={props.href}
        data-active={props.isActive}
        class={classes()}
        onClick={() => props.onClick?.()}
      >
        {props.children}
      </a>
    </Show>
  );
}
export function SidebarTrigger(props: { class?: string }) {
  const ctx = useSidebar();
  return (
    <Button
      data-sidebar="trigger"
      variant="ghost"
      size="icon"
      class={cn('size-7', props.class)}
      onClick={() => ctx.toggleSidebar()}
    >
      <Icon icon={PanelLeft} />
      <span class="sr-only">Toggle Sidebar</span>
    </Button>
  );
}
