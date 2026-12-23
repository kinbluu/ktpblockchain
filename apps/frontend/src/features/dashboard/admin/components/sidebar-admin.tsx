import { For, } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { Home, Shield } from 'lucide';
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
} from '@/components/sidebar';
import { UserMenu } from '@/components/user-menu';
import { Icon } from '@/lib/icon';

const menuItems = [{ id: 'dashboard', label: 'Dashboard', icon: Home, to: '/admin/dashboard' }];

export function SidebarAdmin(props: { children?: JSX.Element }) {
  return (
    <SidebarProvider>
      <Sidebar class="bg-white border-b border-slate-200">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem class="flex items-center space-x-3">
              <div class="shrink-0 w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Icon icon={Shield} class="w-6 h-6 text-white" />
              </div>
              <div class="flex-1 min-w-0">
                <h1 class="text-xl font-bold text-slate-900 truncate">Admin</h1>
                <p class="text-xs text-slate-500 truncate">Sistem Identitas</p>
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Menu Item</SidebarGroupLabel>
            <SidebarMenu>
              <For each={menuItems}>
                {(item) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton href={item.to}>
                      <Icon icon={item.icon} />
                      {item.label}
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
      </Sidebar>
      <SidebarInset>{props.children}</SidebarInset>
    </SidebarProvider>
  );
}
