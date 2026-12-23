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
    <div class="p-6 space-y-6 bg-slate-50/50 min-h-screen">
      <Title>Dashboard Verifikasi - E - KTP Blockchain</Title>
      <div class="grid gap-4 md:grid-cols-3">
        <StatsCardAdmin
          title="Antrian Pending"
          value={stats().pending}
          icon={<Icon icon={Clock} class="text-orange-500" />}
        />
        <StatsCardAdmin
          title="Terverifikasi"
          value={stats().verified}
          icon={<Icon icon={CheckCircle} class="text-green-500" />}
        />
        <StatsCardAdmin
          title="Total Pendaftar"
          value={stats().total}
          icon={<Icon icon={Users} class="text-blue-500" />}
        />
      </div>
      <Card>
        <CardHeader class="flex flex-row items-center justify-between pb-2">
          <CardTitle class="text-lg font-medium">Daftar Permohonan E-KTP</CardTitle>
          <Button animated variant="outline" onClick={() => void refetch()} disabled={isLoading()}>
            <Icon icon={RefreshCcw} class={['w-4 h-4 mr-2', isLoading() ? 'animate-spin' : '']} />
            Refresh Data
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu Submit</TableHead>
                <TableHead>NIK</TableHead>
                <TableHead>Nama Lengkap</TableHead>
                <TableHead>Status</TableHead>
                <TableHead class="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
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
                    <TableRow class="hover:bg-slate-50">
                      <TableCell class="font-mono text-xs">
                        {new Date(row.createdAt || '2024-01-01').toLocaleString() || '-'}
                      </TableCell>
                      <TableCell class="font-medium">{row.nik}</TableCell>
                      <TableCell>{row.nama_lengkap}</TableCell>
                      <TableCell>
                        <StatusBadgeAdmin status={row.status ?? ''} />
                      </TableCell>
                      <TableCell class="text-right">
                        <Show
                          when={row.status === 'PENDING'}
                          fallback={<span class="text-xs text-muted-foreground">Selesai</span>}
                        >
                          <Button
                            animated
                            size="sm"
                            onClick={() => setSelectedRegistrant({ data: row, id: row.id })}
                          >
                            Tinjau Data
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
