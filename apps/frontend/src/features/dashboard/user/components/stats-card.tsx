import type { IconNode } from 'lucide';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Icon } from '@/lib/icon';

const colorClasses = {
  blue: 'bg-primary-50 text-blue-600',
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
    <Card class="shadow-md border-slate-200 hover:shadow-lg transition-all duration-300">
      <CardContent>
        <div class="flex items-start justify-between">
          <div class="flex-1 min-w-0">
            <p class="text-sm text-slate-500 mb-1 font-medium">{props.title}</p>
            <p class="text-3xl font-bold text-slate-900">{props.value}</p>
            {props.trend && (
              <p
                class={cn(
                  'text-sm mt-2 font-semibold',
                  props.trendUp ? 'text-green-600' : 'text-red-600',
                )}
              >
                {props.trendUp ? '↑' : '↓'} {props.trend}
              </p>
            )}
          </div>
          <div class={cn('p-3 rounded-lg shrink-0', colorClasses[props.color ?? 'blue'])}>
            <Icon icon={props.icon} class="w-6 h-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
