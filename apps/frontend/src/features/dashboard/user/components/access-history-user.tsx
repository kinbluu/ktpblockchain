import { For, Show } from 'solid-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Building2, CircleCheck as CheckCircle, XCircle, AlertCircle } from 'lucide';
import { Icon } from '@/lib/icon';
import type { AccessLog } from '../types/user-types';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'approved':
      return <Icon icon={CheckCircle} class="w-5 h-5 text-green-500" />;
    case 'denied':
      return <Icon icon={XCircle} class="w-5 h-5 text-red-500" />;
    case 'pending':
      return <Icon icon={AlertCircle} class="w-5 h-5 text-yellow-500" />;
    default:
      return <Icon icon={Clock} class="w-5 h-5 text-gray-500" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'approved':
      return 'bg-green-100 text-green-700';
    case 'denied':
      return 'bg-red-100 text-red-700';
    case 'pending':
      return 'bg-yellow-100 text-yellow-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case 'approved':
      return 'Disetujui';
    case 'denied':
      return 'Ditolak';
    case 'pending':
      return 'Pending';
    default:
      return status;
  }
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return 'Baru saja';
  if (diffMins < 60) return `${diffMins} menit yang lalu`;
  if (diffHours < 24) return `${diffHours} jam yang lalu`;
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

export function AccessHistoryUser(props: { logs: AccessLog[] }) {
  return (
    <Card class="min-w-0 gap-3 shadow-xs">
      <CardHeader class="block px-4 sm:px-6">
        <div class="flex items-start justify-between">
          <div>
            <CardTitle class="text-lg">Riwayat Akses</CardTitle>
            <p class="text-sm text-slate-500 mt-1">
              Aktivitas akses data terbaru oleh pihak ketiga
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            href="/dashboard/activity-monitoring"
            class="text-primary hover:bg-blue-50"
          >
            Lihat Semua
          </Button>
        </div>
      </CardHeader>

      <CardContent class="px-4 sm:px-6">
        <div class="space-y-3">
          <ScrollArea class="h-75 rounded-md">
            <Show
              when={props.logs.length > 0}
              fallback={
                <div class="text-center py-8">
                  <Icon icon={Clock} class="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p class="text-sm text-slate-500">Belum ada riwayat akses</p>
                </div>
              }
            >
              <For each={props.logs}>
                {(log) => (
                  <div class="border-b py-4 pr-2 last:border-0">
                    <div class="mb-3 flex flex-wrap items-start justify-between gap-2">
                      <div class="flex items-start space-x-3 flex-1 min-w-0">
                        <div class="shrink-0 w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                          <Icon icon={Building2} class="w-5 h-5 text-slate-600" />
                        </div>
                        <div class="flex-1 min-w-0">
                          <h4 class="text-sm font-semibold wrap-anywhere">
                            {log.accessor_name}
                          </h4>
                          <p class="text-xs text-slate-500">{log.accessor_type}</p>
                        </div>
                      </div>
                      <div class="flex items-center space-x-2 shrink-0 max-sm:[&>svg]:hidden">
                        {getStatusIcon(log.status)}
                        <span
                          class={cn(
                            'text-xs font-medium px-2 py-1 rounded-full',
                            getStatusColor(log.status),
                          )}
                        >
                          {getStatusLabel(log.status)}
                        </span>
                      </div>
                    </div>

                    <div class="space-y-1.5 sm:ml-13 text-xs wrap-anywhere">
                      <div class="flex items-start gap-2">
                        <span class="text-slate-500 font-medium min-w-fit">Data diakses:</span>
                        <span class="font-medium text-slate-900">{log.data_accessed}</span>
                      </div>
                      <div class="flex items-start gap-2">
                        <span class="text-slate-500 font-medium min-w-fit">Tujuan:</span>
                        <span class="text-slate-700">{log.purpose}</span>
                      </div>
                      <div class="flex items-start gap-2">
                        <span class="text-slate-500 font-medium min-w-fit">Waktu:</span>
                        <span class="text-slate-700">{formatDate(log.access_time)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </For>
            </Show>
          </ScrollArea>
        </div>
      </CardContent>
    </Card>
  );
}
