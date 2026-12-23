import type { JSX } from '@solidjs/web';
import { Home } from 'lucide';
import { Sidebar } from '@/components/sidebar';

const menuItems = [{ label: 'Dashboard', icon: Home, to: '/admin/dashboard' }];

export function SidebarAdmin(props: { children?: JSX.Element }) {
  return (
    <Sidebar title="Admin" items={menuItems}>
      {props.children}
    </Sidebar>
  );
}
