import { For, Show, createSignal, onSettled } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  StatsCardAdmin,
  StatusBadgeAdmin,
} from '@/features/dashboard/admin/components/stats-card-admin';
import { VerificationModal } from '@/features/dashboard/admin/components/verification-modal-admin';
import { CircleCheck as CheckCircle, Clock, Loader2, RefreshCcw, Users } from 'lucide';
import { Icon } from '@/lib/icon';
import { getAllDataKtp, type KtpRecord } from '@/lib/services';

export default function AdminDashboardIndex() {
  const [selectedRegistrant, setSelectedRegistrant] = createSignal<{
    data: KtpRecord;
    id: string;
  } | null>(null);
  const [registrants, setRegistrants] = createSignal<KtpRecord[]>([]);
  const [isLoading, setIsLoading] = createSignal(true);

  const refetch = async () => {
    setIsLoading(true);
    try {
      const data = await getAllDataKtp();
      setRegistrants(Array.isArray(data) ? data : []);
    } catch {
      /* keep the previous list when the backend is unreachable */
    } finally {
      setIsLoading(false);
    }
  };

  onSettled(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await getAllDataKtp();
        if (!cancelled) setRegistrants(Array.isArray(data) ? data : []);
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void load();
    const timer = setInterval(load, 5000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  });

  const stats = () => ({
    total: registrants().length,
    pending: registrants().filter((d) => d.status === 'PENDING').length,
    verified: registrants().filter((d) => d.status === 'VERIFIED').length,
  });

  const handleVerificationComplete = () => {
    setSelectedRegistrant(null);
    void refetch();
  };

  return (
    <div class="@container space-y-5 sm:space-y-6">
      <Title>Verifikasi e-KTP - Digital ID Blockchain</Title>
      <h1 class="text-2xl font-bold tracking-tight sm:text-3xl">Verifikasi e-KTP</h1>
      <div class="grid grid-cols-3 gap-2 sm:gap-4">
        <StatsCardAdmin
          title="Menunggu"
          value={stats().pending}
          icon={<Icon icon={Clock} class="text-orange-500" />}
        />
        <StatsCardAdmin
          title="Terverifikasi"
          value={stats().verified}
          icon={<Icon icon={CheckCircle} class="text-green-500" />}
        />
        <StatsCardAdmin
          title="Total pendaftar"
          value={stats().total}
          icon={<Icon icon={Users} class="text-blue-500" />}
        />
      </div>
      <Card class="gap-0 py-0 shadow-xs">
        <CardHeader class="flex items-center justify-between gap-2 p-4 sm:px-6">
          <CardTitle class="text-lg">Daftar permohonan</CardTitle>
          <Button variant="outline" class="h-10 bg-card" onClick={() => void refetch()} disabled={isLoading()}>
            <Icon icon={RefreshCcw} class={isLoading() ? 'motion-safe:animate-spin' : ''} />
            <span class="max-sm:sr-only">Muat ulang</span>
          </Button>
        </CardHeader>
        <CardContent class="border-t px-0">
          <Table class="@max-3xl:block">
            <TableHeader class="bg-slate-50 @max-3xl:sr-only">
              <TableRow>
                <TableHead class="pl-6">Waktu pengajuan</TableHead>
                <TableHead>NIK</TableHead>
                <TableHead>Nama Lengkap</TableHead>
                <TableHead>Status</TableHead>
                <TableHead class="pr-6 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody class="@max-3xl:block @max-3xl:[&_td[colspan]]:block @max-3xl:[&_tr:has(td[colspan])]:block">
              <Show when={isLoading()}>
                <TableRow>
                  <TableCell colspan={5} class="h-24 text-center">
                    <div class="flex justify-center items-center gap-2 text-muted-foreground">
                      <Icon icon={Loader2} class="animate-spin" /> Memuat data...
                    </div>
                  </TableCell>
                </TableRow>
              </Show>
              <Show when={!isLoading()}>
                <For each={registrants()}>
                  {(row) => (
                    <TableRow class="@max-3xl:grid @max-3xl:grid-cols-[1fr_auto] @max-3xl:items-center @max-3xl:gap-2 @max-3xl:p-4 @max-3xl:[&>td]:p-0">
                      <TableCell class="py-4 pl-6 text-xs text-muted-foreground tabular-nums @max-3xl:col-start-1 @max-3xl:row-start-3 @max-3xl:whitespace-normal">
                        {row.createdAt ? new Date(row.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '—'}
                      </TableCell>
                      <TableCell class="tabular-nums @max-3xl:col-span-2 @max-3xl:row-start-2 @max-3xl:text-xs">
                        <span class="@3xl:hidden">NIK </span>{row.nik}
                      </TableCell>
                      <TableCell class="font-semibold whitespace-normal wrap-anywhere @max-3xl:col-start-1 @max-3xl:row-start-1">{row.nama_lengkap}</TableCell>
                      <TableCell class="@max-3xl:col-start-2 @max-3xl:row-start-1 @max-3xl:text-right">
                        <StatusBadgeAdmin status={row.status ?? ''} />
                      </TableCell>
                      <TableCell class="pr-6 text-right @max-3xl:col-start-2 @max-3xl:row-start-3">
                        <Show
                          when={row.status === 'PENDING'}
                          fallback={<span class="text-xs text-muted-foreground">Selesai</span>}
                        >
                          <Button
                            class="h-10 @3xl:h-9"
                            onClick={() => setSelectedRegistrant({ data: row, id: row.id })}
                          >
                            Tinjau
                          </Button>
                        </Show>
                      </TableCell>
                    </TableRow>
                  )}
                </For>
              </Show>
              <Show when={!isLoading() && registrants().length === 0}>
                <TableRow>
                  <TableCell colspan={5} class="text-center py-8 text-muted-foreground">
                    Tidak ada data ditemukan.
                  </TableCell>
                </TableRow>
              </Show>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Show when={selectedRegistrant()}>
        {(selected) => (
          <VerificationModal
            isOpen={!!selectedRegistrant()}
            data={selected().data}
            id={selected().id}
            onClose={() => setSelectedRegistrant(null)}
            onComplete={handleVerificationComplete}
          />
        )}
      </Show>
    </div>
  );
}
