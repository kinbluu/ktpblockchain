import { For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useLocation } from '@solidjs/router';
import { Activity, Home, Settings, Shield, User } from 'lucide';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from '@/components/sidebar';
import { UserMenu } from '@/components/user-menu';
import { Icon } from '@/lib/icon';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home, to: '/dashboard' },
  { id: 'profile', label: 'Profil Saya', icon: User, to: '/dashboard/profile' },
  {
    id: 'pantau-aktivitas',
    label: 'Pantauan Aktivitas',
    icon: Activity,
    to: '/dashboard/activity-monitoring',
  },
  { id: 'settings', label: 'Pengaturan', icon: Settings, to: '/dashboard/settings' },
];

function SidebarBody() {
  const ctx = useSidebar();
  const location = useLocation();
  const expanded = () => ctx.state() === 'expanded' || ctx.isMobile();
  return (
    <>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem class="flex items-center space-x-3">
            <div class="shrink-0 w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Icon icon={Shield} class="w-6 h-6 text-white" />
            </div>
            <Show when={expanded()}>
              <div class="flex-1 min-w-0">
                <h1 class="text-xl font-bold text-slate-900 truncate">ID Digital</h1>
                <p class="text-xs text-slate-500 truncate">Sistem Identitas</p>
              </div>
            </Show>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <Show when={expanded()}>
            <SidebarGroupLabel>Menu Item</SidebarGroupLabel>
          </Show>
          <SidebarMenu>
            <For each={menuItems}>
              {(item) => (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    href={item.to}
                    isActive={location.pathname === item.to}
                    class={expanded() ? '' : 'justify-center'}
                  >
                    <Icon icon={item.icon} class="shrink-0" />
                    <Show when={expanded()}>
                      <span>{item.label}</span>
                    </Show>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </For>
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </>
  );
}

export function SidebarUser(props: { children?: JSX.Element }) {
  return (
    <SidebarProvider>
      <Sidebar class="bg-white border-b border-slate-200">
        <SidebarBody />
      </Sidebar>
      <SidebarInset>{props.children}</SidebarInset>
    </SidebarProvider>
  );
}
