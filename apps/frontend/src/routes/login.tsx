import { createEffect } from 'solid-js';
import { Title } from '@solidjs/meta';
import { useNavigate } from '@solidjs/router';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LoginForm } from '@/features/auth/components/login-form';
import { isAdmin, isAuthenticated, useAuth } from '@/lib/auth';

export default function Login() {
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
    <div class="min-h-screen min-w-screen flex justify-center align-middle items-center">
      <Title>Login - E - KTP Blockchain</Title>
      <Card class="w-full max-w-md">
        <CardHeader class="space-y-1">
          <CardTitle class="text-2xl font-bold text-center">Login</CardTitle>
          <CardDescription class="text-center">Login kedalam akun anda</CardDescription>
        </CardHeader>
        <CardContent>
          <LoginForm redirectUrl="/dashboard" />
        </CardContent>
        <CardFooter class="flex-col gap-2">
          <Button type="submit" class="w-full" form="loginForm">
            Login
          </Button>
        </CardFooter>
        <div class="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span class="bg-background text-muted-foreground relative z-10 px-2">Or</span>
        </div>
        <div class="text-sm text-center">
          Belum punya akun?{' '}
          <a href="/register" class="underline underline-offset-4 text-primary">
            Daftar disini
          </a>
        </div>
      </Card>
    </div>
  );
}
