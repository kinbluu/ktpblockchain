import { Show } from 'solid-js';
import { Badge } from '@/components/ui/badge';
import type { TxItem } from '../types/blockchain-user';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function DetailTransaction(props: { tx: TxItem | null; onClose: () => void }) {
  return (
    <Dialog open={!!props.tx} onOpenChange={props.onClose}>
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detail Transaksi</DialogTitle>
          <DialogDescription>Snapshot data immutability dari Local Blockchain.</DialogDescription>
        </DialogHeader>

        <Show when={props.tx}>
          {(tx) => (
            <div class="grid gap-4 py-4 text-sm">
              <div class="grid grid-cols-4 items-center gap-4 border-b pb-2">
                <span class="font-medium text-muted-foreground">Status</span>
                <Badge class="w-fit bg-green-500 hover:bg-green-600">Success</Badge>
              </div>
              <div class="grid grid-cols-4 items-center gap-4 border-b pb-2">
                <span class="font-medium text-muted-foreground">Tx Hash</span>
                <code class="col-span-3 text-xs bg-slate-100 p-2 rounded break-all font-mono select-all">
                  {tx().hash}
                </code>
              </div>
              <div class="grid grid-cols-4 items-center gap-4 border-b pb-2">
                <span class="font-medium text-muted-foreground">Actor</span>
                <code class="col-span-3 text-xs bg-slate-100 p-2 rounded font-mono select-all">
                  {tx().actor}
                </code>
              </div>

              <div class="mt-2 grid grid-cols-1 items-center">
                <span class="font-medium text-muted-foreground mb-2 block">
                  Raw Event Data (On-Chain)
                </span>
                <pre class="bg-slate-950 text-slate-50 p-4 rounded-md text-sm overflow-x-auto w-full">
                  {JSON.stringify(
                    tx().rawEvent,
                    (_key, value) => (typeof value === 'bigint' ? value.toString() : value),
                    2,
                  )}
                </pre>
              </div>
            </div>
          )}
        </Show>
      </DialogContent>
    </Dialog>
  );
}
