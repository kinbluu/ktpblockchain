import { Title } from '@solidjs/meta';
import { createEffect } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { RegisterForm } from '@/features/auth/components/register-form';
import { isAdmin, isAuthenticated, useAuth } from '@/lib/auth';

export default function Register() {
  const auth = useAuth();
  const navigate = useNavigate();

  createEffect(
    () => auth.session(),
    (s) => {
      if (s && isAuthenticated(s))
        navigate(isAdmin(s.user.role) ? '/admin/dashboard' : '/dashboard');
    },
  );

  return (
    <>
      <Title>Register - E - KTP Blockchain</Title>
      <RegisterForm />
    </>
  );
}
