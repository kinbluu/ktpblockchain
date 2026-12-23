import { Show, createEffect } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useNavigate } from '@solidjs/router';
import { SidebarTrigger } from '@/components/sidebar';
import { SidebarAdmin } from '@/features/dashboard/admin/components/sidebar-admin';
import { isAdmin, useAuth } from '@/lib/auth';

export default function AdminDashboardLayout(props: { children?: JSX.Element }) {
  const auth = useAuth();
  const navigate = useNavigate();

  createEffect(
    () => auth.session(),
    (s) => {
      if (s === undefined) return;
      if (s === null) navigate('/');
      else if (!isAdmin(s.user.role)) navigate('/dashboard');
    },
  );

  return (
    <Show when={isAdmin(auth.session()?.user.role)}>
      <SidebarAdmin>
        <header class="sticky top-0 z-30 border-b bg-card">
          <div class="mx-auto flex h-17 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
            <SidebarTrigger class="-ml-3" />
            <span class="border-l pl-4 text-sm font-semibold">Portal Admin Dukcapil</span>
          </div>
        </header>
        <div class="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{props.children}</div>
      </SidebarAdmin>
    </Show>
  );
}
