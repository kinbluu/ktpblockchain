import { Title } from '@solidjs/meta';
import { DataAccessActivity } from '@/features/dashboard/user/components/data-access-activity';

export default function ActivityMonitoring() {
  return (
    <>
      <Title>Pantauan Aktivitas - E - KTP Blockchain</Title>
      <DataAccessActivity />
    </>
  );
}
