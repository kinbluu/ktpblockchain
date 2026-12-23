import { createSignal } from 'solid-js';
import { Title } from '@solidjs/meta';
import { AccessHistoryUser } from '@/features/dashboard/user/components/access-history-user';
import { ProfileCardUser } from '@/features/dashboard/user/components/profile-user';
import StatsCard from '@/features/dashboard/user/components/stats-card';
import type { AccessLog, ActiveConsent } from '@/features/dashboard/user/types/user-types';
import { Activity, FileCheck, Shield, Users } from 'lucide';
import { BlockchainTraceTool } from '@/features/dashboard/user/components/blockchain-trace';
import { ActiveConsentsUser } from '@/features/dashboard/user/components/active-consents-user';
import { DeleteConsenst } from '@/features/dashboard/user/components/delete-dialog';
import { toast } from '@/lib/toast';
import { mockupAccessLog, mockupConsenst } from '@/types/mockup-data';
import { useAuth } from '@/lib/auth';
import { createKtpData } from '@/lib/use-ktp';

export default function DashboardIndex() {
  const auth = useAuth();
  const user = () => auth.session()?.user;

  const accessLogs: AccessLog[] = mockupAccessLog;
  const [consents, setConsents] = createSignal<ActiveConsent[]>(mockupConsenst);
  const [alertOpen, setAlertOpen] = createSignal(false);
  const [selectedConsentId, setSelectedConsentId] = createSignal<string | null>(null);

  const data_ktp = createKtpData(() => user()?.id);

  const handleRevokeConsent = (id: string) => {
    setSelectedConsentId(id);
    setAlertOpen(true);
  };

  const handleConfirmRevoke = () => {
    const id = selectedConsentId();
    if (!id) return;
    toast.success('Persetujuan telah dicabut dengan sukses.');
    setConsents((prev) =>
      prev.map((consent) => (consent.id === id ? { ...consent, status: 'revoked' } : consent)),
    );
    setSelectedConsentId(null);
  };

  return (
    <div class="space-y-5">
      <Title>Dashboard - E - KTP Blockchain</Title>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-6">
        <StatsCard
          title="Total Akses"
          value={accessLogs.length}
          icon={Activity}
          trend="+3 bulan ini"
          trendUp={true}
          color="blue"
        />
        <StatsCard
          title="Persetujuan Aktif"
          value={consents().filter((c) => c.status === 'active').length}
          icon={Shield}
          color="green"
        />
        <StatsCard
          title="Organisasi Terhubung"
          value={new Set(consents().map((c) => c.organization)).size}
          icon={Users}
          color="purple"
        />
        <StatsCard
          title="Data Terverifikasi"
          value={data_ktp()?.isVerified ? '100%' : '0%'}
          icon={FileCheck}
          color="green"
        />
      </div>
      <div class="grid grid-cols-1 gap-5">
        <div class="md:col-span-2">
          <ProfileCardUser personal_info={data_ktp()} user={user()} />
        </div>
        <div class="md:col-span-2">
          <AccessHistoryUser logs={accessLogs} />
        </div>
      </div>
      <div class="grid grid-cols-1 gap-4">
        <ActiveConsentsUser consents={consents()} onRevoke={handleRevokeConsent} />
        <BlockchainTraceTool />
      </div>

      <DeleteConsenst
        isOpen={alertOpen()}
        setIsOpen={setAlertOpen}
        consentOrganization={consents().find((c) => c.id === selectedConsentId())?.organization}
        onConfirm={handleConfirmRevoke}
      />
    </div>
  );
}
