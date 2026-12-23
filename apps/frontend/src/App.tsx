import { Title } from '@solidjs/meta';
import { Loading, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { useIsRouting } from '@solidjs/router';
import { AuthProvider } from './lib/auth';
import { Toaster } from './components/ui/toaster';
import { Router } from './router';
import './global.css';

function AppShell(props: { children?: JSX.Element }) {
  const isRouting = useIsRouting();
  return (
    <>
      <Title>E - KTP Blockchain</Title>
      <Toaster />
      <Show when={isRouting()}>
        <div class="bg-primary fixed top-0 left-0 right-0 z-[200] h-0.5 animate-pulse" />
      </Show>
      <Loading
        fallback={
          <div class="min-h-svh flex items-center justify-center text-sm text-muted-foreground">
            Memuat...
          </div>
        }
      >
        {props.children}
      </Loading>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>{(props) => <AppShell>{props.children}</AppShell>}</Router>
    </AuthProvider>
  );
}
