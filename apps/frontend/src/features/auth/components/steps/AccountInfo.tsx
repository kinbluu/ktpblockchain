import { createSignal } from 'solid-js';
import { CardTitle } from '@/components/ui/card';
import { FieldGroup } from '@/components/ui/field';
import { TextField } from '@/components/form/text-field';
import type { FormApi } from '@/components/form/form';
import { authClient } from '@/lib/auth';

export function AccountInfoFields(props: { form: FormApi }) {
  const [usernameError, setUsernameError] = createSignal<string | undefined>();
  const [checking, setChecking] = createSignal(false);

  const checkUsername = async () => {
    const value = String(props.form.values().username ?? '');
    if (!value) return;
    setChecking(true);
    try {
      const response = await authClient.isUsernameAvailable(value);
      setUsernameError(response?.available ? undefined : 'Username tidak tersedia!');
    } catch {
      setUsernameError('Terjadi kesalahan saat memeriksa username!');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div class="space-y-4">
      <CardTitle class="text-xl">Informasi Akun</CardTitle>
      <FieldGroup>
        <TextField
          form={props.form}
          name="username"
          label="Username"
          placeholder="Username"
          error={checking() ? undefined : usernameError()}
          onBlur={() => void checkUsername()}
        />
        <TextField form={props.form} name="email" label="Email" placeholder="Email" />
        <TextField
          form={props.form}
          name="password"
          label="Password"
          placeholder="Password"
          type="password"
        />
        <TextField
          form={props.form}
          name="confirm_password"
          label="Confirm Password"
          placeholder="Confirm Password"
          type="password"
        />
      </FieldGroup>
    </div>
  );
}
