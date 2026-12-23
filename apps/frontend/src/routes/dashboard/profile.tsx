import { Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { DashboardSkeleton } from '@/components/dashboard-skeleton';
import { AddressCard } from '@/features/dashboard/user/components/profile-card/address-info-card';
import { ConnectedServicesCard } from '@/features/dashboard/user/components/profile-card/connected-services-card';
import { ContactInfoCard } from '@/features/dashboard/user/components/profile-card/contact-info-card';
import { DocumentPreviewCard } from '@/features/dashboard/user/components/profile-card/document-preview-card';
import { IdentityCard } from '@/features/dashboard/user/components/profile-card/identity-card';
import { PersonalDataCard } from '@/features/dashboard/user/components/profile-card/personal-data-card';
import { QuickActionsCard } from '@/features/dashboard/user/components/profile-card/quick-actions-card';
import { SecurityStatusCard } from '@/features/dashboard/user/components/profile-card/security-status-card';
import type {
  ConnectedService,
  UserDocument,
  UserSecurity,
} from '@/features/dashboard/user/types/user-types';
import { useAuth } from '@/lib/auth';
import { createKtpData } from '@/lib/use-ktp';

const mockDocuments: UserDocument[] = [
  { id: '1', document_type: 'ktp_front', document_url: '/placeholder-ktp-front.jpg' },
  { id: '2', document_type: 'ktp_back', document_url: '/placeholder-ktp-back.jpg' },
  { id: '3', document_type: 'selfie', document_url: '/placeholder-selfie.jpg' },
];

const mockSecurity: UserSecurity = {
  password_updated_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  two_factor_enabled: true,
  biometric_enabled: true,
  suspicious_activity_monitoring: true,
};

const mockServices: ConnectedService[] = [
  { service_type: 'bank', service_name: 'BCA', service_identifier: '****1234', is_connected: true },
  {
    service_type: 'government',
    service_name: 'e-KTP Digital',
    service_identifier: '',
    is_connected: true,
  },
];

export default function Profile() {
  const auth = useAuth();
  const user = () => auth.session()?.user;
  const ktp_data = createKtpData(() => user()?.id);

  return (
    <>
      <Title>Profil Saya - E - KTP Blockchain</Title>
      <Show when={ktp_data()} fallback={<DashboardSkeleton />}>
        {(data) => (
          <div class="mx-auto">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div class="space-y-6 lg:col-span-2">
                <IdentityCard profile={data()} user={user()} />
                <PersonalDataCard profile={data()} />
                <ContactInfoCard
                  profile={data()}
                  UserInfo={user() || { email: '', emailVerified: false }}
                />
                <AddressCard address={data()} />
              </div>
              <div class="space-y-6">
                <SecurityStatusCard security={mockSecurity} />
                <QuickActionsCard />
                <DocumentPreviewCard documents={mockDocuments} />
                <ConnectedServicesCard services={mockServices} />
              </div>
            </div>
          </div>
        )}
      </Show>
    </>
  );
}
