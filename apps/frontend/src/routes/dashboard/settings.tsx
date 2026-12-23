import { Title } from '@solidjs/meta';
import { ProfileSection } from '@/features/settings/components/profile-section';
import { SecuritySection } from '@/features/settings/components/security-section';
import { SessionSection } from '@/features/settings/components/session-section';

export default function Settings() {
  return (
    <div class="flex flex-col gap-y-6">
      <Title>Pengaturan - E - KTP Blockchain</Title>
      <section id="general">
        <ProfileSection />
      </section>
      <section id="security">
        <SecuritySection />
      </section>
      <section id="sessions">
        <SessionSection />
      </section>
    </div>
  );
}
