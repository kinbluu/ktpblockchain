import type { JSX } from '@solidjs/web';
import { Activity, Home, Settings, User } from 'lucide';
import { Sidebar } from '@/components/sidebar';

const menuItems = [
  { label: 'Dashboard', icon: Home, to: '/dashboard' },
  { label: 'Profil Saya', icon: User, to: '/dashboard/profile' },
  { label: 'Pantauan Aktivitas', icon: Activity, to: '/dashboard/activity-monitoring' },
  { label: 'Pengaturan', icon: Settings, to: '/dashboard/settings' },
];

export function SidebarUser(props: { children?: JSX.Element }) {
  return (
    <Sidebar title="ID Digital" items={menuItems}>
      {props.children}
    </Sidebar>
  );
}
