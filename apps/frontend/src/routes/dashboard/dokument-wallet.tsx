import { Show, createMemo } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Button } from '@/components/ui/button';
import { IdentityDocumentCard } from '@/features/dashboard/user/components/document/identity-card-document';
import type { DocumentData } from '@/features/dashboard/user/types/blockchain-user';
import { FileText } from 'lucide';
import { Icon } from '@/lib/icon';
import { useAuth } from '@/lib/auth';
import { createKtpData } from '@/lib/use-ktp';
import { MetadataSchema } from '@/features/dashboard/user/types/blockchain-user';

export default function DokumentWallet() {
  const auth = useAuth();
  const user = () => auth.session()?.user;
  const ktpRecord = createKtpData(() => user()?.id);

  const document = createMemo((): DocumentData | undefined => {
    const record = ktpRecord();
    if (!record) return undefined;
    let raw: unknown = record.metadata ?? {};
    if (typeof raw === 'string') {
      try {
        raw = JSON.parse(raw);
      } catch {
        raw = {};
      }
    }
    const parsed = MetadataSchema.partial().safeParse(raw);
    const metadata = parsed.success ? parsed.data : {};
    let colorTheme = 'from-slate-600 to-slate-900';
    const docType = metadata.id || 'Dokumen';
    if (metadata.id === 'E-KTP') colorTheme = 'from-blue-600 to-blue-900';
    else if (docType === 'KK') colorTheme = 'from-emerald-600 to-teal-900';
    else if (docType === 'NPWP') colorTheme = 'from-yellow-500 to-orange-700';
    return {
      id: record.id,
      hash: record.txHash ?? '',
      rawTimestamp: record.blockchainDate ?? '',
      type: docType,
      name: metadata.fullName || 'Tanpa Nama',
      number: metadata.nik || '---',
      color: colorTheme,
    };
  });

  return (
    <div class="space-y-6">
      <Title>Dompet Identitas - E - KTP Blockchain</Title>
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 class="text-2xl font-bold tracking-tight">Dompet Identitas</h2>
          <p class="text-muted-foreground">
            Dokumen resmi Anda yang tersimpan aman di jaringan Blockchain.
          </p>
        </div>
        <Button animated>+ Tambah Dokumen</Button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <Show when={document()}>{(doc) => <IdentityDocumentCard doc={doc()} />}</Show>
        <div class="border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center h-[240px] text-slate-400 hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group">
          <div class="p-4 rounded-full bg-slate-100 group-hover:scale-110 transition-transform mb-3">
            <Icon icon={FileText} class="w-6 h-6" />
          </div>
          <span class="font-medium">Request Dokumen Baru</span>
        </div>
      </div>
    </div>
  );
}
