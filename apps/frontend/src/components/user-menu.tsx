import { Show, createSignal } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ChevronsUpDown, LogOut, User } from 'lucide';
import { Icon } from '@/lib/icon';
import { authClient, useAuth } from '@/lib/auth';

const itemClass =
  'hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none';

export function UserMenu(props: { onSelect: () => void }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const [open, setOpen] = createSignal(false);
  const user = () => auth.session()?.user;
  let trigger!: HTMLButtonElement;
  let menu!: HTMLDivElement;

  const select = () => {
    setOpen(false);
    props.onSelect();
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open()) {
      event.preventDefault();
      setOpen(false);
      trigger.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    setOpen(true);
    queueMicrotask(() => {
      const items = Array.from(menu.querySelectorAll<HTMLElement>('a, button'));
      const current = items.findIndex((item) => item === document.activeElement);
      const next =
        event.key === 'ArrowDown' ? current + 1 : current <= 0 ? items.length - 1 : current - 1;
      items[next % items.length]?.focus();
    });
  };

  const handleLogout = async () => {
    select();
    try {
      await authClient.signOut();
    } catch {
      /* session may already be gone */
    }
    auth.setSession(null);
    navigate('/');
  };

  return (
    <div
      class="relative"
      onKeyDown={handleKey}
      onFocusOut={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={(element) => {
          trigger = element;
        }}
        type="button"
        aria-expanded={open() ? 'true' : 'false'}
        aria-label={user()?.name ?? 'User'}
        class="flex h-12 w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 aria-expanded:bg-sidebar-accent aria-expanded:text-sidebar-accent-foreground md:group-data-[collapsible=icon]:size-8 md:group-data-[collapsible=icon]:p-0"
        onClick={() => setOpen(!open())}
      >
        <Avatar class="h-8 w-8">
          <Show
            when={user()?.image}
            fallback={
              <AvatarFallback>
                <Icon icon={User} class="h-4 w-4" />
              </AvatarFallback>
            }
          >
            <AvatarImage alt="User avatar" src={user()?.image ?? undefined} />
          </Show>
        </Avatar>
        <div class="grid min-w-0 flex-1 text-left text-sm leading-tight md:group-data-[collapsible=icon]:hidden">
          <span class="truncate font-semibold">{user()?.name ?? 'User'}</span>
          <span class="truncate text-xs">{user()?.email ?? ''}</span>
        </div>
        <Icon
          icon={ChevronsUpDown}
          class="ml-auto size-4 shrink-0 md:group-data-[collapsible=icon]:hidden"
        />
      </button>

      <Show when={open()}>
        <div class="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <div
          ref={(element) => {
            menu = element;
          }}
          class="bg-popover text-popover-foreground absolute bottom-full right-0 z-50 mb-1 w-full min-w-56 rounded-lg border p-1 wrap-anywhere shadow-md md:bottom-0 md:left-full md:mb-0 md:ml-1"
        >
          <div class="px-2 py-1.5">
            <div class="flex flex-col space-y-1">
              <p class="text-sm font-medium leading-none">{user()?.name ?? 'User'}</p>
              <p class="text-xs leading-none text-muted-foreground">{user()?.email ?? ''}</p>
            </div>
          </div>
          <a href="/dashboard/profile" class={itemClass} onClick={select}>
            Profile
          </a>
          <a href="/dashboard/settings" class={itemClass} onClick={select}>
            Settings
          </a>
          <div class="-mx-1 my-1 h-px bg-border" />
          <button type="button" class={itemClass} onClick={handleLogout}>
            <Icon icon={LogOut} class="mr-2 h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </Show>
    </div>
  );
}
