import { For } from 'solid-js';
import { Skeleton } from '@/components/ui/skeleton';

export function DashboardSkeleton() {
  return (
    <div class="p-6 space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <Skeleton class="h-5 w-40 mb-6" />
            <div class="flex items-center gap-6">
              <Skeleton class="h-24 w-24 rounded-full flex-shrink-0" />
              <div class="space-y-3 w-full">
                <Skeleton class="h-8 w-1/2" />
                <Skeleton class="h-4 w-1/3" />
              </div>
            </div>
          </div>

          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div class="flex items-center gap-2 mb-8">
              <Skeleton class="h-5 w-5" />
              <Skeleton class="h-5 w-48" />
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <For each={['w-12', 'w-16', 'w-20', 'w-20']}>
                {(w) => (
                  <div class="space-y-2">
                    <Skeleton class={`h-3 ${w}`} />
                    <Skeleton class="h-5 w-full" />
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>

        <div class="space-y-6">
          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm h-fit">
            <Skeleton class="h-5 w-40 mb-4" />
            <Skeleton class="h-24 w-full rounded-lg mb-6" />
            <div class="space-y-4">
              <For each={[1, 2, 3, 4]}>
                {() => (
                  <div class="flex items-center gap-3">
                    <Skeleton class="h-5 w-5 rounded-full flex-shrink-0" />
                    <Skeleton class="h-4 w-3/4" />
                  </div>
                )}
              </For>
            </div>
          </div>

          <div class="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <Skeleton class="h-5 w-32 mb-2" />
            <Skeleton class="h-4 w-48" />
          </div>
        </div>
      </div>
    </div>
  );
}
