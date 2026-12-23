import { Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { Button, RippleButton } from '@/components/ui/button';
import { Features } from '@/components/features';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { HowItsWorks } from '@/components/how-its-works';
import { useAuth, isAdmin } from '@/lib/auth';

function UserAction() {
  const auth = useAuth();
  return (
    <Show when={auth.session() !== undefined}>
      <Show
        when={auth.session()}
        fallback={
          <nav class="flex items-center gap-1 sm:gap-3">
            <RippleButton variant="link" class="h-11 px-2 text-foreground sm:px-4" href="/login">
              Masuk
            </RippleButton>
            <RippleButton variant="default" class="h-11 rounded-full px-4 sm:px-6" href="/register">
              Daftar
            </RippleButton>
          </nav>
        }
      >
        {(session) => (
          <div class="flex items-center gap-2">
            <Button
              class="h-11 rounded-full"
              href={isAdmin(session().user.role) ? '/admin/dashboard' : '/dashboard'}
            >
              Dashboard
            </Button>
          </div>
        )}
      </Show>
    </Show>
  );
}

export default function Index() {
  return (
    <div class="min-h-screen bg-card">
      <Title>E - KTP Blockchain</Title>
      <Header>
        <UserAction />
      </Header>
      <main>
        <Hero />
        <Features />
        <HowItsWorks />
      </main>
      <Footer />
    </div>
  );
}
