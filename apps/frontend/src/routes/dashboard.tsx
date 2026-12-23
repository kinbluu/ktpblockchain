import { Show, createEffect } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useNavigate } from '@solidjs/router';
import { HeaderUser } from '@/features/dashboard/user/components/header-user';
import { SidebarUser } from '@/features/dashboard/user/components/sidebar-user';
import { Skeleton } from '@/components/ui/skeleton';
import { isAdmin, useAuth } from '@/lib/auth';

export default function DashboardLayout(props: { children?: JSX.Element }) {
  const auth = useAuth();
  const navigate = useNavigate();

  createEffect(
    () => auth.session(),
    (s) => {
      if (s === undefined) return;
      if (s === null) navigate('/');
      else if (isAdmin(s.user.role)) navigate('/admin/dashboard');
    },
  );

  return (
    <div class="bg-gray-50">
      <SidebarUser>
        <HeaderUser />
        <div class="flex-1 overflow-auto">
          <div class="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <Show
              when={auth.session() && !isAdmin(auth.session()?.user.role)}
              fallback={
                <>
                  <Skeleton class="h-8 w-3/4" />
                  <Skeleton class="h-4 w-full" />
                  <Skeleton class="h-4 w-2/3" />
                </>
              }
            >
              {props.children}
            </Show>
          </div>
        </div>
      </SidebarUser>
    </div>
  );
}
