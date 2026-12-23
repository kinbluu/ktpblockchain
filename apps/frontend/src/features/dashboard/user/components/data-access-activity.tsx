import { For, Show, createSignal, onSettled } from 'solid-js';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { publicClient, STORAGE_CONTRACT_ADDRESS, storageContractAbi } from '@/lib/blockchain';
import { Activity, ShieldAlert, ShieldCheck, ShieldX, Wifi } from 'lucide';
import { Icon } from '@/lib/icon';

interface EKTPLogArgs {
  permissionId?: string;
  requester?: string;
  owner?: string;
  recordId?: bigint;
  purpose?: string;
  expiryTime?: bigint;
  timestamp?: bigint;
  actionType?: string;
}

type RawLog = {
  transactionHash?: string | null;
  logIndex?: number;
  args?: unknown;
};

type ActivityLog = {
  id: string;
  hash: string;
  title: string;
  actor: string;
  details: string;
  timestamp: Date;
  type: 'request' | 'approve' | 'reject' | 'store';
};

export function DataAccessActivity() {
  const [logs, setLogs] = createSignal<ActivityLog[]>([]);
  const [isConnected, setIsConnected] = createSignal(false);
  const [isLoading, setIsLoading] = createSignal(true);

  const formatLog = (log: RawLog, type: ActivityLog['type']) => {
    const args = (log.args ?? {}) as EKTPLogArgs;
    const time = new Date(Number(args.timestamp ?? 0) * 1000);
    const newActivity: ActivityLog = {
      id: `${log.transactionHash}-${log.logIndex}`,
      hash: log.transactionHash || '0x',
      title: args.actionType || (type === 'request' ? 'Permintaan Data' : 'Persetujuan Data'),
      actor: args.requester || args.owner || 'Alamat tidak dikenali',
      details: args.purpose ? `Tujuan: ${args.purpose}` : `Record ID: ${args.recordId?.toString()}`,
      timestamp: time,
      type,
    };
    return newActivity;
  };

  const appendLogs = (incoming: ActivityLog[]) => {
    setLogs((prev) => [...prev, ...incoming.filter((log) => !prev.some((l) => l.id === log.id))]);
  };

  onSettled(() => {
    let cancelled = false;
    const unwatchers: Array<() => void> = [];

    publicClient
      .getBlockNumber()
      .then(() => {
        if (!cancelled) setIsConnected(true);
      })
      .catch(() => {
        if (!cancelled) setIsConnected(false);
      });

    // viem decodes args from the JSON ABI without exported event types.
    const getEvents = async (eventName: string): Promise<RawLog[]> =>
      (await publicClient.getContractEvents({
        address: STORAGE_CONTRACT_ADDRESS,
        abi: storageContractAbi,
        eventName,
        fromBlock: 'earliest',
        toBlock: 'latest',
      })) as unknown as RawLog[];

    const fetchHistoryLog = async () => {
      try {
        setIsLoading(true);
        const requestsLogs = await getEvents('DataRequested');
        const approveLogs = await getEvents('DataApproved');
        const rejectLogs = await getEvents('DataRejected');
        const storeLogs = await getEvents('DataStored');
        if (cancelled) return;

        const allLogs = [
          ...requestsLogs.map((l) => formatLog(l, 'request')),
          ...approveLogs.map((l) => formatLog(l, 'approve')),
          ...rejectLogs.map((l) => formatLog(l, 'reject')),
          ...storeLogs.map((l) => formatLog(l, 'store')),
        ];
        allLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setLogs(allLogs);
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchHistoryLog();

    const watch = (eventName: string, type: ActivityLog['type']) => {
      try {
        return publicClient.watchContractEvent({
          address: STORAGE_CONTRACT_ADDRESS,
          abi: storageContractAbi,
          eventName,
          onLogs: (newLogs) => appendLogs(newLogs.map((l) => formatLog(l as RawLog, type))),
        } as Parameters<typeof publicClient.watchContractEvent>[0]);
      } catch {
        return undefined;
      }
    };
    for (const [eventName, type] of [
      ['DataRequested', 'request'],
      ['DataApproved', 'approve'],
      ['DataRejected', 'reject'],
      ['DataStored', 'store'],
    ] as const) {
      const unwatch = watch(eventName, type);
      if (unwatch) unwatchers.push(unwatch);
    }

    return () => {
      cancelled = true;
      unwatchers.forEach((unwatch) => {
        try {
          unwatch();
        } catch {
          /* ignore */
        }
      });
    };
  });

  return (
    <Card class="col-span-1 lg:col-span-3 h-full flex flex-col border-indigo-500/20">
      <CardHeader>
        <div class="flex items-center justify-between">
          <div class="space-y-1">
            <CardTitle>
              <Icon icon={Activity} class="h-5 w-5 text-indigo-500" />
              Jejak Akses Data
            </CardTitle>
            <CardDescription>
              Transparansi aktivitas permintaan dan persetujuan data E-KTP.
            </CardDescription>
          </div>
          <div
            class={[
              'flex items-center gap-2 px-2 py-1 rounded text-xs font-mono',
              isConnected() ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700',
            ]}
          >
            <Icon icon={Wifi} class="h-3 w-3" />
            <span>{isConnected() ? 'CONNECTED' : 'DISCONNECTED'}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent class="flex-1 p-0">
        <ScrollArea class="h-[400px] px-6 pb-4">
          <Show when={isLoading()}>
            <div class="py-8 text-center text-sm text-muted-foreground">
              Memuat riwayat blockchain...
            </div>
          </Show>

          <Show when={!isLoading() && logs().length === 0}>
            <div class="py-8 text-center text-sm text-muted-foreground border-2 border-dashed rounded-lg m-4">
              Belum ada aktivitas tercatat.
            </div>
          </Show>
          <For each={logs()}>
            {(log) => (
              <div class="flex items-center justify-between p-4 border rounded-lg bg-card animate-in slide-in-from-top-2 fade-in duration-500 mt-5">
                <div class="flex items-center gap-4">
                  <div
                    class={[
                      'p-2 rounded-full',
                      log.type === 'request'
                        ? 'bg-orange-100 text-orange-600'
                        : log.type === 'approve'
                          ? 'bg-green-100 text-green-600'
                          : log.type === 'reject'
                            ? 'bg-red-100 text-red-600'
                            : 'bg-blue-100 text-blue-600',
                    ]}
                  >
                    <Icon
                      icon={
                        log.type === 'request'
                          ? ShieldAlert
                          : log.type === 'reject'
                            ? ShieldX
                            : ShieldCheck
                      }
                      class="h-5 w-5"
                    />
                  </div>
                  <div>
                    <p class="text-sm font-medium leading-none">{log.title}</p>
                    <p class="text-xs text-muted-foreground mt-1 font-mono">
                      {log.actor.substring(0, 6)}...{log.actor.substring(38)}
                    </p>
                    <p class="text-[10px] text-muted-foreground mt-1">{log.details}</p>
                  </div>
                </div>
                <div class="flex flex-col items-end gap-1">
                  <span class="text-[10px] text-muted-foreground font-mono">
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
            )}
          </For>
        </ScrollArea>
      </CardContent>
      <CardFooter class="mt-8 flex justify-center">
        <div class="flex items-center gap-2 text-xs text-gray-400">
          <Icon icon={ShieldCheck} class="w-4 h-4" />
          <span>Privasi Anda dilindungi oleh transparansi blockchain.</span>
          <a href="#" class="underline hover:text-gray-600">
            Pelajari lebih lanjut
          </a>
        </div>
      </CardFooter>
    </Card>
  );
}
