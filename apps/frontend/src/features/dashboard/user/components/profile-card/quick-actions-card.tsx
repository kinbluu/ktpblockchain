import { For } from 'solid-js';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, FileText, Lock, Settings, Download } from 'lucide';
import { Icon } from '@/lib/icon';

const actions = [
  { icon: Edit, label: 'Ubah Informasi Pribadi', color: 'blue' },
  { icon: FileText, label: 'Update Dokumen', color: 'blue', to: '/dashboard/dokument-wallet' },
  { icon: Lock, label: 'Ganti Password', color: 'blue' },
  { icon: Settings, label: 'Pengaturan Privasi', color: 'blue', to: '/dashboard/settings' },
  { icon: Download, label: 'Unduh Digital ID', color: 'blue' },
];

export function QuickActionsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Aksi Cepat</CardTitle>
        <CardDescription>Manajemen Profil</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-2">
          <For each={actions}>
            {(action) => (
              <Button
                animated
                variant="outline"
                class="w-full flex items-center space-x-3"
                href={action.to}
              >
                <Icon icon={action.icon} class="w-4 h-4 text-blue-600" />
                {action.label}
              </Button>
            )}
          </For>
        </div>
      </CardContent>
    </Card>
  );
}
