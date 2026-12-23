import { SidebarTrigger } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Bell } from 'lucide';
import { Icon } from '@/lib/icon';

export function HeaderUser() {
  return (
    <header class="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-4 shadow-sm transition-[width,height] ease-linear">
      <div class="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div class="min-w-0">
          <SidebarTrigger class="-ml-1" />
        </div>
        <div class="flex items-center space-x-3 sm:space-x-6 shrink-0">
          <Button variant="ghost" size="icon" class="relative text-slate-600 hover:bg-slate-100">
            <Icon icon={Bell} class="w-5 h-5 sm:w-6 sm:h-6" />
            <span class="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
          </Button>
          <Separator orientation="vertical" class="h-6 hidden sm:block" />
        </div>
      </div>
    </header>
  );
}
