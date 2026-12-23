import { For } from 'solid-js';
import { Card, CardContent } from '@/components/ui/card';
import type { TxItem } from '../types/blockchain-user';
import { CircleCheck as CheckCircle, Clock, FileText } from 'lucide';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/lib/icon';

export function TransactionList(props: {
  data: TxItem[];
  privacy: boolean;
  onDetail: (tx: TxItem) => void;
}) {
  return (
    <div class="grid gap-3">
      <For each={props.data}>
        {(tx) => (
          <Card class="hover:shadow-md transition-all border-l-4 border-l-blue-500/50 group">
            <CardContent class="p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div class="flex items-start gap-4">
                <div class="mt-1 p-2 bg-green-100 text-green-700 rounded-full group-hover:scale-110 transition-transform">
                  <Icon icon={CheckCircle} class="h-[18px] w-[18px]" />
                </div>
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <h4 class="font-semibold text-sm md:text-base">{tx.title}</h4>
                    <Badge variant="secondary" class="text-[10px] h-5">
                      Confirmed
                    </Badge>
                  </div>

                  <div class="text-xs md:text-sm text-muted-foreground font-mono bg-slate-50 w-fit px-1 rounded">
                    {props.privacy ? `${tx.hash.substring(0, 8)}...****` : tx.hash}
                  </div>

                  <div class="flex gap-2 mt-1">
                    <For each={tx.metadata}>
                      {(tag) => (
                        <Badge variant="outline" class="text-[10px] bg-white">
                          {tag}
                        </Badge>
                      )}
                    </For>
                  </div>
                </div>
              </div>

              <div class="flex flex-col items-end gap-2 w-full md:w-auto pl-12 md:pl-0">
                <div class="text-xs text-muted-foreground flex items-center gap-1">
                  <Icon icon={Clock} class="h-3 w-3" />
                  {tx.timestamp.toLocaleString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
                <Button
                  animated
                  size="sm"
                  variant="outline"
                  class="h-8 text-xs"
                  onClick={() => props.onDetail(tx)}
                >
                  <Icon icon={FileText} class="h-3 w-3 mr-2" />
                  Detail
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </For>
    </div>
  );
}
