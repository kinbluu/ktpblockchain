import { createSignal } from 'solid-js';
import { Loader2 } from 'lucide';
import { authClient } from '@/lib/auth';
import { SettingsCard } from '@/components/settings-card';
import { toast } from '@/lib/toast';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Icon } from '@/lib/icon';

export function SecuritySection() {
  const [isLoading, setIsLoading] = createSignal(false);
  const [passwords, setPasswords] = createSignal({ current: '', new: '', confirm: '' });

  const handleChangePassword = async () => {
    const p = passwords();
    if (p.new !== p.confirm) {
      toast.error('Password tidak cocok');
      return;
    }
    setIsLoading(true);
    try {
      await authClient.changePassword({
        currentPassword: p.current,
        newPassword: p.new,
        revokeOtherSessions: true,
      });
      toast.success('Password berhasil diubah');
      setPasswords({ current: '', new: '', confirm: '' });
    } catch {
      toast.error('Gagal mengubah password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SettingsCard
      title="Keamanan"
      description="Kelola kata sandi dan preferensi keamanan Anda."
      footer={
        <Button
          animated
          onClick={handleChangePassword}
          disabled={isLoading()}
          class="text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading() && <Icon icon={Loader2} class="w-4 h-4 animate-spin" />}
          Ubah Password
        </Button>
      }
    >
      <div class="space-y-4 max-w-md">
        <FieldSet>
          <Field>
            <FieldLabel>Password Sekarang</FieldLabel>
            <Input
              type="password"
              value={passwords().current}
              onInput={(e) => setPasswords({ ...passwords(), current: e.currentTarget.value })}
              class="border border-gray-300 rounded-md"
            />
          </Field>
        </FieldSet>

        <div class="grid grid-cols-2 gap-4">
          <FieldSet>
            <Field>
              <FieldLabel>New Password</FieldLabel>
              <Input
                type="password"
                value={passwords().new}
                onInput={(e) => setPasswords({ ...passwords(), new: e.currentTarget.value })}
                class="border border-gray-300 rounded-md"
              />
            </Field>
          </FieldSet>
          <FieldSet>
            <Field>
              <FieldLabel>Confirm Password</FieldLabel>
              <Input
                type="password"
                value={passwords().confirm}
                onInput={(e) => setPasswords({ ...passwords(), confirm: e.currentTarget.value })}
                class="border border-gray-300 rounded-md"
              />
            </Field>
          </FieldSet>
        </div>
      </div>
    </SettingsCard>
  );
}
