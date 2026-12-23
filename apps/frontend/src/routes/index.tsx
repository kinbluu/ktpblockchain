import { Show } from 'solid-js';
import { Title } from '@solidjs/meta';
import { RippleButton } from '@/components/ui/button';
import { Button } from '@/components/ui/button';
import { Features } from '@/components/features';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { Hero } from '@/components/hero';
import { HowItsWorks } from '@/components/how-its-works';
import { useAuth, isAdmin } from '@/lib/auth';

function UserAction() {
  const auth = useAuth();
  return (
    <Show
      when={auth.session() !== undefined}
      fallback={<div class="py-6">Loading user...</div>}
    >
      <Show
        when={auth.session()}
        fallback={
          <nav class="hidden md:flex items-center gap-8">
            <RippleButton variant="link" class="rounded-full" href="/login">
              Masuk
            </RippleButton>
            <RippleButton variant="default" class="rounded-full" href="/register">
              Daftar
            </RippleButton>
          </nav>
        }
      >
        {(session) => (
          <div class="flex items-center gap-2">
            <Button
              type="button"
              class="mb-2"
              href={isAdmin(session().user.role) ? '/admin/dashboard' : '/dashboard'}
            >
              Back to Dashboard
            </Button>
          </div>
        )}
      </Show>
    </Show>
  );
}

export default function Index() {
  return (
    <div class="min-h-screen">
      <Title>E - KTP Blockchain</Title>
      <Header>
        <UserAction />
      </Header>
      <Hero />
      <Features />
      <HowItsWorks />
      <Footer />
    </div>
  );
}
