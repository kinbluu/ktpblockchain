import { Show, createSignal } from 'solid-js';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Loader2, CircleCheck as CheckCircle, ShieldAlert } from 'lucide';
import { Icon } from '@/lib/icon';
import type { KtpRecord } from '@/lib/services';
import { createBlockchainKtpRecord, createBlockchainRecord } from '@/lib/services';
import { toast } from '@/lib/toast';

export function VerificationModal(props: {
  isOpen: boolean;
  data: KtpRecord;
  id: string;
  onClose: () => void;
  onComplete: (id: string, status: 'VERIFIED' | 'REJECTED', txHash?: string) => void;
}) {
  const [isProcessing, setIsProcessing] = createSignal(false);

  const handleApprove = async () => {
    setIsProcessing(true);
    try {
      const {
        ipfsCid,
        ipfsUrl,
        generateHash,
        txHash,
        contractRecordId,
        blockNumber,
        metadata,
        blockchainDate,
      } = await createBlockchainKtpRecord(props.data);
      if (!contractRecordId) throw new Error('Contract Record ID tidak ada');
      const inserted = await createBlockchainRecord({
        personalId: props.id,
        contractRecordId,
        ipfsCid,
        ipfsUrl,
        txHash,
        blockNumber,
        generateHash,
        blockchainDate,
        metadata,
      });
      props.onComplete(inserted.id, 'VERIFIED', txHash);
      toast.success('KTP berhasil diverifikasi dan dicatat di blockchain');
    } catch (error) {
      console.error('Gagal verifikasi:', error);
      toast.error(error instanceof Error ? error.message : 'Gagal menulis ke blockchain!');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!confirm('Yakin ingin menolak data ini?')) return;
    props.onComplete(props.id, 'REJECTED');
  };

  return (
    <Dialog open={props.isOpen} onOpenChange={props.onClose}>
      <DialogContent class="max-h-[90svh] max-w-4xl overflow-y-auto p-4 wrap-anywhere sm:p-6">
        <DialogHeader>
          <DialogTitle>Tinjau Data Pendaftar</DialogTitle>
          <DialogDescription>
            Validasi kelengkapan data sebelum melakukan pencatatan di Blockchain (Immutable).
          </DialogDescription>
        </DialogHeader>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div class="space-y-4">
            <h4 class="font-semibold flex items-center gap-2 text-sm text-slate-500 uppercase tracking-wider">
              <Icon icon={CheckCircle} class="h-4 w-4" /> Data Diri
            </h4>
            <div class="grid gap-4 border p-4 rounded-lg bg-slate-50">
              <div class="grid gap-1">
                <Label class="text-xs text-muted-foreground">Nomor Induk Kependudukan (NIK)</Label>
                <div class="font-mono font-medium text-lg">{props.data.nik}</div>
              </div>
              <div class="grid gap-1">
                <Label class="text-xs text-muted-foreground">Nama Lengkap</Label>
                <div class="font-medium">{props.data.nama_lengkap}</div>
              </div>
              <div class="grid gap-1">
                <Label class="text-xs text-muted-foreground">Alamat</Label>
                <div>{props.data.alamat}</div>
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <h4 class="font-semibold flex items-center gap-2 text-sm text-slate-500 uppercase tracking-wider">
              <Icon icon={ShieldAlert} class="h-4 w-4" /> Lampiran Dokumen
            </h4>
            <div class="flex min-h-28 items-center justify-center rounded-lg border border-dashed bg-slate-50 p-4 text-center text-muted-foreground md:min-h-60">
              <p class="text-sm">Pratinjau dokumen belum tersedia.</p>
            </div>
          </div>
        </div>

        <Separator />

        <DialogFooter class="flex justify-between gap-4 sm:gap-0 sm:justify-between">
          <Button animated variant="outline" onClick={props.onClose} disabled={isProcessing()}>
            Batal
          </Button>
          <Button
            animated
            variant="destructive"
            onClick={handleReject}
            disabled={isProcessing()}
            class="min-w-[150px]"
          >
            Tolak Permohonan
          </Button>
          <Button
            animated
            onClick={handleApprove}
            disabled={isProcessing()}
            class="bg-blue-600 hover:bg-blue-700 min-w-[150px]"
          >
            <Show
              when={isProcessing()}
              fallback={
                <>
                  <Icon icon={CheckCircle} class="mr-2 h-4 w-4" />
                  Verifikasi &amp; Mint
                </>
              }
            >
              <Icon icon={Loader2} class="mr-2 h-4 w-4 animate-spin" />
              Minting...
            </Show>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
