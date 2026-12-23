import { createSignal } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import type { LoginSchema } from '../types/login-schema';
import { authClient, isAdmin, useAuth } from '@/lib/auth';
import { toast } from '@/lib/toast';
import z from 'zod';
import { TextField } from '@/components/form/text-field';
import { createForm } from '@/components/form/form';

const login = async (data: LoginSchema) => {
  const { success } = z.email().safeParse(data.UsernameOrEmail);
  if (!success) {
    const { user } = await authClient.signIn.username({
      username: data.UsernameOrEmail,
      password: data.password,
    });
    return user;
  }
  const { user } = await authClient.signIn.email({
    email: data.UsernameOrEmail,
    password: data.password,
  });
  return user;
};

export function LoginForm(props: { redirectUrl?: string }) {
  const navigate = useNavigate();
  const auth = useAuth();
  const [pending, setPending] = createSignal(false);
  const form = createForm({ UsernameOrEmail: '', password: '' });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (pending()) return;
    if (
      !form.validate({
        safeParse: (v: unknown) =>
          z
            .object({ UsernameOrEmail: z.string().min(1), password: z.string().min(1) })
            .safeParse(v),
      })
    )
      return;
    setPending(true);
    try {
      const user = await login(form.values() as unknown as LoginSchema);
      await auth.refresh();
      if (!auth.session()) {
        auth.setSession({ user, session: { id: '' } });
      }
      toast.success(`${user?.name} Selamat datang!`);
      navigate(isAdmin(user?.role) ? '/admin/dashboard' : props.redirectUrl || '/dashboard');
    } catch (error) {
      toast.error((error as Error).message);
    } finally {
      setPending(false);
    }
  };

  return (
    <form id="loginForm" onSubmit={handleSubmit}>
      <div class="flex flex-col gap-6">
        <TextField
          form={form}
          name="UsernameOrEmail"
          label="Username atau Email"
          placeholder="Username atau Email"
        />
        <TextField
          form={form}
          name="password"
          label="Password"
          placeholder="Password"
          type="password"
        />
      </div>
    </form>
  );
}
