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
    <div class="auth-page">
      <Title>Masuk - Digital ID Blockchain</Title>
      <Card class="w-full max-w-md shadow-lg sm:p-8">
        <CardHeader class="text-center sm:px-0">
          <CardTitle class="text-2xl font-bold tracking-tight">Masuk</CardTitle>
          <CardDescription>Masuk ke akun Digital ID Anda</CardDescription>
        </CardHeader>
        <CardContent class="sm:px-0">
          <LoginForm redirectUrl="/dashboard" />
        </CardContent>
        <CardFooter class="sm:px-0">
          <Button type="submit" class="h-11 w-full" form="loginForm">
            Masuk
          </Button>
        </CardFooter>
        <div class="border-t pt-5 text-sm text-center text-muted-foreground">
          Belum punya akun?{' '}
          <a href="/register" class="font-semibold hover:underline underline-offset-4 text-primary">
            Daftar
          </a>
        </div>
      </Card>
    </div>
  );
}
