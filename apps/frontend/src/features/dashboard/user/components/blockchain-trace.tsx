import { Show, createMemo, createSignal, onSettled } from 'solid-js';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Shield, Eye, EyeOff, Download, Search, Filter } from 'lucide';
import { Icon } from '@/lib/icon';
import type { TxItem, TxType } from '../types/blockchain-user';
import { Tabs, TabsContent, TabsContents, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { publicClient, STORAGE_CONTRACT_ADDRESS, storageContractAbi } from '@/lib/blockchain';
import { TransactionList } from './transaction-list';
import { DetailTransaction } from './detail-transaction';

type TraceLog = {
  transactionHash?: string | null;
  args?: { timestamp?: bigint | number; owner?: string };
};

export function BlockchainTraceTool() {
  const [transactions, setTransactions] = createSignal<TxItem[]>([]);
  const [searchQuery, setSearchQuery] = createSignal('');
  const [privacyMode, setPrivacyMode] = createSignal(true);
  const [selectedTransaction, setSelectedTransaction] = createSignal<TxItem | null>(null);

  onSettled(() => {
    let cancelled = false;
    // viem decodes args from the JSON ABI without exported event types.
    const getEvents = async (eventName: string): Promise<TraceLog[]> =>
      (await publicClient.getContractEvents({
        address: STORAGE_CONTRACT_ADDRESS,
        abi: storageContractAbi,
        eventName,
        fromBlock: 'earliest',
      })) as unknown as TraceLog[];

    const fetchData = async () => {
      try {
        const storeLogs = await getEvents('HashStored');
        const requestsLog = await getEvents('DataRequested');
        const approveLogs = await getEvents('DataApproved');
        if (cancelled) return;

        const toItem = (log: TraceLog, category: TxType, title: string): TxItem => ({
          hash: `${log.transactionHash ?? ''}`,
          category,
          title,
          timestamp: new Date(Number(log.args?.timestamp ?? 0) * 1000),
          actor: log.args?.owner ?? '',
          metadata: ['E-Ktp', 'Metadata', 'File'],
          rawEvent: log.args ?? {},
        });

        const formattedLogs: TxItem[] = [
          ...storeLogs.map((log) => toItem(log, 'STORE', 'Penyimpanan Data')),
          ...requestsLog.map((log) => toItem(log, 'CONSENT', 'Permintaan Data')),
          ...approveLogs.map((log) => toItem(log, 'CONSENT', 'Persetujuan Data')),
        ];
        setTransactions(
          formattedLogs.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()),
        );
      } catch {
        /* node unreachable: keep an empty trace */
      }
    };
    void fetchData();
    return () => {
      cancelled = true;
    };
  });

  const searchedTransactions = createMemo(() =>
    transactions().filter(
      (tx) =>
        tx.hash.toLowerCase().includes(searchQuery().toLowerCase()) ||
        tx.title.toLowerCase().includes(searchQuery().toLowerCase()) ||
        tx.actor.toLowerCase().includes(searchQuery().toLowerCase()),
    ),
  );
  const dataSharingLogs = createMemo(() =>
    searchedTransactions().filter((t) => t.category === 'STORE'),
  );
  const consentLogs = createMemo(() =>
    searchedTransactions().filter((t) => t.category === 'CONSENT'),
  );
  const verifyLogs = createMemo(() =>
    searchedTransactions().filter((t) => t.category === 'VERIFY'),
  );

  const handleClickDetail = (tx: TxItem) => setSelectedTransaction(tx);
  const handleCloseModal = () => setSelectedTransaction(null);

  return (
    <Card class="w-full shadow-xs">
      <CardHeader class="block px-4 sm:px-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle class="mb-1 flex items-center gap-2 text-lg">
              <Icon icon={Shield} class="h-5 w-5" />
              Pelacak Blockchain
            </CardTitle>
            <CardDescription>
              Lacak semua aktivitas blockchain Anda dengan privasi terjamin
            </CardDescription>
          </div>
          <Button
            variant={privacyMode() ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPrivacyMode(!privacyMode())}
            class="flex items-center gap-2"
          >
            <Icon icon={privacyMode() ? EyeOff : Eye} class="h-4 w-4" />
            {privacyMode() ? 'Mode Privasi' : 'Mode Detail'}
          </Button>
        </div>
      </CardHeader>

      <CardContent class="space-y-4 px-4 sm:px-6">
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative min-w-48 flex-1">
            <Icon
              icon={Search}
              class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500"
            />
            <Input
              placeholder="Cari transaksi atau hash..."
              value={searchQuery()}
              onInput={(e) => setSearchQuery(e.currentTarget.value)}
              class="pl-10"
            />
          </div>
          <Button variant="outline" size="sm">
            <Icon icon={Filter} class="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>

        <Show when={privacyMode()}>
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p class="text-sm text-blue-800">
              <Icon icon={Shield} class="mr-1 inline size-4" />
              <strong>Mode Privasi Aktif:</strong> Informasi sensitif disembunyikan untuk melindungi
              identitas Anda
            </p>
          </div>
        </Show>

        <Tabs defaultValue="ALL" class="@container w-full">
          <TabsList class="grid h-auto w-full grid-cols-2 auto-rows-[40px] @xl:grid-cols-4 [&>button]:whitespace-normal [&>button]:text-xs">
            <TabsTrigger value="ALL">Semua</TabsTrigger>
            <TabsTrigger value="STORE">Penyimpanan Data</TabsTrigger>
            <TabsTrigger value="CONSENT">Persetujuan</TabsTrigger>
            <TabsTrigger value="VERIFY" disabled>
              Verifikasi
            </TabsTrigger>
          </TabsList>
          <TabsContents>
            <Show when={searchedTransactions().length === 0}>
              <div class="text-center py-10 text-muted-foreground border-2 border-dashed rounded-xl">
                Tidak ada transaksi ditemukan.
              </div>
            </Show>
            <TabsContent value="ALL" class="space-y-3">
              <TransactionList
                data={searchedTransactions()}
                privacy={privacyMode()}
                onDetail={handleClickDetail}
              />
            </TabsContent>
            <TabsContent value="STORE">
              <TransactionList
                data={dataSharingLogs()}
                privacy={privacyMode()}
                onDetail={handleClickDetail}
              />
            </TabsContent>
            <TabsContent value="CONSENT">
              <TransactionList
                data={consentLogs()}
                privacy={privacyMode()}
                onDetail={handleClickDetail}
              />
            </TabsContent>
            <TabsContent value="VERIFY">
              <TransactionList
                data={verifyLogs()}
                privacy={privacyMode()}
                onDetail={handleClickDetail}
              />
            </TabsContent>
          </TabsContents>
        </Tabs>

        <DetailTransaction tx={selectedTransaction()} onClose={handleCloseModal} />

        <Card class="bg-slate-50 py-0 shadow-none">
          <CardContent class="p-4">
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div class="text-2xl font-bold text-blue-600">10</div>
                <div class="text-sm text-gray-600">Total Transaksi</div>
              </div>
              <div>
                <div class="text-2xl font-bold text-green-600">15</div>
                <div class="text-sm text-gray-600">Berhasil</div>
              </div>
              <div>
                <div class="text-2xl font-bold text-gray-600">0</div>
                <div class="text-sm text-gray-600">Menunggu</div>
              </div>
              <div>
                <div class="text-2xl font-bold text-purple-600">3</div>
                <div class="text-sm text-gray-600">Organisasi</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="flex gap-2 justify-end">
          <Button variant="outline" size="sm">
            <Icon icon={Download} class="h-4 w-4 mr-2" />
            Export Laporan
          </Button>
          <Button variant="outline" size="sm">
            Lihat di Explorer
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
