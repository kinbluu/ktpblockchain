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
      <div class="p-6 space-y-6 bg-slate-50/50 min-h-screen">
        <SidebarAdmin>
          <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <SidebarTrigger class="md:hidden" />
            <div>
              <h1 class="text-3xl font-bold tracking-tight text-slate-900">Dashboard Verifikasi</h1>
              <p class="text-muted-foreground">
                Portal Admin Dukcapil - Validasi Identitas On-Chain
              </p>
            </div>
          </div>
          {props.children}
        </SidebarAdmin>
      </div>
    </Show>
  );
}
