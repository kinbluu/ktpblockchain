import { SidebarTrigger } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { Bell } from 'lucide';
import { Icon } from '@/lib/icon';

export function HeaderUser() {
  return (
    <header class="sticky top-0 z-30 border-b bg-card">
      <div class="mx-auto flex h-17 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <SidebarTrigger class="-ml-3" />
        <span class="border-l pl-4 text-sm font-semibold">Portal Pengguna</span>
        <Button href="/dashboard/activity-monitoring" variant="ghost" size="icon" class="ml-auto size-11 text-muted-foreground">
          <Icon icon={Bell} class="size-5" />
          <span class="sr-only">Pantauan aktivitas</span>
        </Button>
      </div>
    </header>
  );
}
