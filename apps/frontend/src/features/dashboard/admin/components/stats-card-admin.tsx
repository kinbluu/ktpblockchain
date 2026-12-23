import type { JSX } from '@solidjs/web';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

export function StatsCardAdmin(props: { title: string; value: number; icon: JSX.Element }) {
  return (
    <Card>
      <CardContent class="p-6 flex items-center justify-between">
        <div class="space-y-1">
          <p class="text-sm font-medium text-muted-foreground">{props.title}</p>
          <p class="text-2xl font-bold">{props.value}</p>
        </div>
        <div class="p-3 bg-slate-100 rounded-full">{props.icon}</div>
      </CardContent>
    </Card>
  );
}

const styles: Record<string, string> = {
  PENDING: 'bg-orange-100 text-orange-700 hover:bg-orange-100',
  VERIFIED: 'bg-green-100 text-green-700 hover:bg-green-100',
  REJECTED: 'bg-red-100 text-red-700 hover:bg-red-100',
};

export function StatusBadgeAdmin(props: { status: string }) {
  return <Badge class={styles[props.status] || ''}>{props.status}</Badge>;
}
