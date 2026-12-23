import type { IconNode } from 'lucide';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/lib/icon';

const colorClasses = {
  blue: 'bg-blue-50 text-blue-700',
  green: 'bg-green-50 text-green-600',
  yellow: 'bg-yellow-50 text-yellow-600',
  purple: 'bg-purple-50 text-purple-600',
};

export default function StatsCard(props: {
  title: string;
  value: string | number;
  icon: IconNode;
  trend?: string;
  trendUp?: boolean;
  color?: 'blue' | 'green' | 'yellow' | 'purple';
}) {
  return (
    <Card class="py-4 shadow-xs sm:py-5">
      <CardContent class="flex flex-1 flex-col gap-2 px-3 sm:px-5">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-xs font-medium text-muted-foreground @max-xs:min-h-8 sm:text-sm">{props.title}</p>
          <div class={cn('order-first grid size-9 shrink-0 place-items-center rounded-xl sm:order-last', colorClasses[props.color ?? 'blue'])}>
            <Icon icon={props.icon} class="size-5" />
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-x-3">
          <p class="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{props.value}</p>
          {props.trend && (
            <p class={cn('text-xs font-medium', props.trendUp ? 'text-green-700' : 'text-red-700')}>
              {props.trendUp ? '↑' : '↓'} {props.trend}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
