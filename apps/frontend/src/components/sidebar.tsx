import { For, Show, createContext, createSignal, onSettled, useContext } from 'solid-js';
import { useLocation } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { type IconNode, PanelLeft, Shield, X } from 'lucide';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/components/user-menu';
import { Icon } from '@/lib/icon';
import { cn } from '@/lib/utils';

const SidebarContext = createContext<{ toggle: () => void; expanded: () => boolean }>();

type MenuItem = { label: string; icon: IconNode; to: string };

export function Sidebar(props: { title: string; items: MenuItem[]; children?: JSX.Element }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = createSignal(false);
  const [mobileOpen, setMobileOpen] = createSignal(false);
  const [mobile, setMobile] = createSignal(false);
  let closeButton!: HTMLButtonElement;
  let previousFocus: Element | null;
  const closeMobile = () => {
    if (!mobileOpen()) return;
    setMobileOpen(false);
    queueMicrotask(() => {
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    });
  };
  const toggle = () => {
    if (!mobile()) setCollapsed((value) => !value);
    else if (mobileOpen()) closeMobile();
    else {
      previousFocus = document.activeElement;
      setMobileOpen(true);
      queueMicrotask(() => closeButton.focus());
    }
  };

  onSettled(() => {
    const media = window.matchMedia('(width < 48rem)');
    const onChange = () => {
      setMobile(media.matches);
      closeMobile();
    };
    onChange();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'b' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggle();
      } else if (event.key === 'Escape' && mobileOpen()) {
        closeMobile();
      }
    };
    media.addEventListener('change', onChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  });

  return (
    <SidebarContext value={{ toggle, expanded: () => (mobile() ? mobileOpen() : !collapsed()) }}>
      <div
        class="flex min-h-svh w-full"
        style={{ '--sidebar-width': collapsed() ? '4.5rem' : '15rem' }}
      >
        <div class="hidden shrink-0 transition-[width] duration-300 md:block md:w-(--sidebar-width)" />
        <Show when={mobileOpen()}>
          <div class="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={closeMobile} />
        </Show>
        <aside
          data-slot="sidebar"
          data-collapsible={collapsed() && !mobile() ? 'icon' : ''}
          data-state={collapsed() && !mobileOpen() ? 'collapsed' : 'expanded'}
          class={cn(
            'group bg-sidebar text-sidebar-foreground fixed inset-y-0 left-0 z-50 h-svh w-72 max-w-full flex-col border-slate-200 transition-[width] duration-300 md:z-10 md:flex md:w-(--sidebar-width) md:border-r md:border-b',
            mobileOpen() ? 'flex' : 'hidden',
          )}
        >
          <div class="flex h-17 items-center gap-3 border-b px-4">
            <div class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary">
              <Icon icon={Shield} class="size-6 text-white" />
            </div>
            <div class="min-w-0 flex-1 md:group-data-[collapsible=icon]:hidden">
              <p class="truncate font-bold tracking-tight">{props.title}</p>
              <p class="truncate text-xs text-muted-foreground">Digital ID Blockchain</p>
            </div>
            <button
              ref={(element) => {
                closeButton = element;
              }}
              type="button"
              class="p-2 md:hidden"
              aria-label="Tutup menu"
              onClick={closeMobile}
            >
              <Icon icon={X} class="size-4" />
            </button>
          </div>
          <nav aria-label="Menu utama" class="min-h-0 flex-1 overflow-auto px-3 py-6">
            <ul class="flex flex-col gap-1.5">
              <For each={props.items}>
                {(item) => (
                  <li>
                    <a
                      href={item.to}
                      aria-current={location.pathname === item.to ? 'page' : undefined}
                      title={item.label}
                      class="flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-muted focus-visible:ring-2 aria-[current=page]:bg-primary/10 aria-[current=page]:font-semibold aria-[current=page]:text-primary md:group-data-[collapsible=icon]:justify-center"
                      onClick={closeMobile}
                    >
                      <Icon icon={item.icon} class="size-5 shrink-0" />
                      <span class="truncate md:group-data-[collapsible=icon]:sr-only">
                        {item.label}
                      </span>
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </nav>
          <div class="border-t p-3 md:group-data-[collapsible=icon]:p-5">
            <Show when={!mobile() || mobileOpen()}>
              <UserMenu onSelect={closeMobile} />
            </Show>
          </div>
        </aside>
        <main inert={mobileOpen()} class="bg-slate-50 relative flex min-w-0 flex-1 flex-col">
          {props.children}
        </main>
      </div>
    </SidebarContext>
  );
}

export function SidebarTrigger(props: { class?: string }) {
  const ctx = useContext(SidebarContext);
  return (
    <Button
      data-sidebar="trigger"
      variant="ghost"
      size="icon"
      aria-expanded={ctx.expanded() ? 'true' : 'false'}
      class={cn('size-11', props.class)}
      onClick={ctx.toggle}
    >
      <Icon icon={PanelLeft} />
      <span class="sr-only">Toggle Sidebar</span>
    </Button>
  );
}
