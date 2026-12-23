import { Show, createSignal } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ChevronsUpDown, LogOut, User } from 'lucide';
import { Icon } from '@/lib/icon';
import { authClient, useAuth } from '@/lib/auth';
import { SidebarMenuButton } from './sidebar';

export function UserMenu() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [open, setOpen] = createSignal(false);
  const user = () => auth.session()?.user;

  const handleLogout = async () => {
    setOpen(false);
    try {
      await authClient.signOut();
    } catch {
      /* session may already be gone */
    }
    auth.setSession(null);
    navigate('/');
  };

  return (
    <div class="relative">
      <SidebarMenuButton size="lg" onClick={() => setOpen(!open())}>
        <Avatar class="h-8 w-8">
          <Show
            when={user()?.image}
            fallback={
              <AvatarFallback>
                <Icon icon={User} class="h-4 w-4" />
              </AvatarFallback>
            }
          >
            <AvatarImage alt="User avatar" src={user()!.image!} />
          </Show>
        </Avatar>
        <div class="grid flex-1 text-left text-sm leading-tight">
          <span class="truncate font-semibold">{user()?.name ?? 'User'}</span>
          <span class="truncate text-xs">{user()?.email ?? ''}</span>
        </div>
        <Icon icon={ChevronsUpDown} class="ml-auto size-4" />
      </SidebarMenuButton>

      <Show when={open()}>
        <div class="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <div class="bg-popover text-popover-foreground absolute bottom-full left-0 z-50 mb-1 min-w-56 rounded-lg border p-1 shadow-md">
          <div class="px-2 py-1.5">
            <div class="flex flex-col space-y-1">
              <p class="text-sm font-medium leading-none">{user()?.name ?? 'User'}</p>
              <p class="text-xs leading-none text-muted-foreground">{user()?.email ?? ''}</p>
            </div>
          </div>
          <a
            href="/dashboard/profile"
            class="hover:bg-accent hover:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none"
            onClick={() => setOpen(false)}
          >
            Profile
          </a>
          <a
            href="/dashboard/settings"
            class="hover:bg-accent hover:text-accent-foreground relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm select-none"
            onClick={() => setOpen(false)}
          >
            Settings
          </a>
          <div class="-mx-1 my-1 h-px bg-border" />
          <button
            type="button"
            class="hover:bg-accent hover:text-accent-foreground relative flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm select-none"
            onClick={handleLogout}
          >
            <Icon icon={LogOut} class="mr-2 h-4 w-4" />
            <span>Log out</span>
          </button>
        </div>
      </Show>
    </div>
  );
}
