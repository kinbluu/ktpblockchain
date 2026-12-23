import type { JSX } from '@solidjs/web';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export function StatsCardAdmin(props: { title: string; value: number; icon: JSX.Element }) {
  return (
    <Card class="py-4 shadow-xs @2xl:py-5">
      <CardContent class="flex flex-1 flex-col gap-2 px-1 text-center @2xl:px-5 @2xl:text-left">
        <div class="flex flex-col items-center justify-between gap-2 @2xl:flex-row-reverse">
          <div class="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-50 [&>svg]:size-5">{props.icon}</div>
          <p class="text-xs font-medium text-muted-foreground @2xl:text-sm">{props.title}</p>
        </div>
        <p class="mt-auto text-2xl font-bold tracking-tight tabular-nums @2xl:text-3xl">{props.value}</p>
      </CardContent>
    </Card>
  );
}

const styles: Record<string, string> = {
  PENDING: 'bg-orange-100 text-orange-700 hover:bg-orange-100',
  VERIFIED: 'bg-green-100 text-green-700 hover:bg-green-100',
  REJECTED: 'bg-red-100 text-red-700 hover:bg-red-100',
};

const labels: Record<string, string> = {
  PENDING: 'Menunggu',
  VERIFIED: 'Terverifikasi',
  REJECTED: 'Ditolak',
};

export function StatusBadgeAdmin(props: { status: string }) {
  return <Badge class={styles[props.status] || ''}>{labels[props.status] ?? props.status}</Badge>;
}
