import { For, Show, createSignal, onSettled } from 'solid-js';
import { Laptop, Smartphone, Trash2, Loader2 } from 'lucide';
import { authClient, type SessionInfo } from '@/lib/auth';
import { SettingsCard } from '@/components/settings-card';
import { Icon } from '@/lib/icon';

export function SessionSection() {
  const [sessions, setSessions] = createSignal<SessionInfo[]>([]);
  const [isLoading, setIsLoading] = createSignal(true);
  const [isRevoking, setIsRevoking] = createSignal<string | null>(null);

  onSettled(() => {
    let cancelled = false;
    authClient
      .listSessions()
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setSessions(data);
      })
      .catch((error) => console.error('Failed to fetch sessions:', error))
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  });

  const handleRevoke = async (token: string, sessionId: string) => {
    setIsRevoking(sessionId);
    try {
      await authClient.revokeSession(token);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch {
      alert('Failed to revoke session');
    } finally {
      setIsRevoking(null);
    }
  };

  return (
    <SettingsCard
      title="Active Sessions"
      description="Manage devices where you're currently logged in."
    >
      <div class="space-y-4">
        <Show
          when={!isLoading()}
          fallback={
            <div class="flex justify-center py-6">
              <Icon icon={Loader2} class="w-6 h-6 animate-spin text-gray-400" />
            </div>
          }
        >
          <Show
            when={sessions().length > 0}
            fallback={<p class="text-sm text-gray-500 italic">No active sessions found.</p>}
          >
            <For each={sessions()}>
              {(session) => {
                const isMobile = () => session.userAgent?.toLowerCase().includes('mobile');
                return (
                  <div class="flex items-center justify-between p-3 border rounded-lg bg-gray-50 hover:bg-white transition-colors">
                    <div class="flex items-center gap-3">
                      <div class="p-2 bg-white border rounded-md text-gray-600">
                        <Icon icon={isMobile() ? Smartphone : Laptop} class="w-5 h-5" />
                      </div>
                      <div>
                        <div class="flex items-center gap-2">
                          <p class="text-sm font-medium text-gray-900">
                            {isMobile() ? 'Mobile Device' : 'Desktop Device'}
                          </p>
                          <Show when={session.isCurrent}>
                            <span class="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">
                              DEVICE INI
                            </span>
                          </Show>
                        </div>
                        <p class="text-xs text-gray-500">
                          {session.ipAddress || 'Unknown IP'} •{' '}
                          {new Date(session.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => session.token && void handleRevoke(session.token, session.id)}
                      disabled={isRevoking() === session.id || !session.token}
                      class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-all disabled:opacity-50"
                      title="Revoke Session"
                    >
                      <Icon
                        icon={isRevoking() === session.id ? Loader2 : Trash2}
                        class={`w-4 h-4 ${isRevoking() === session.id ? 'animate-spin' : ''}`}
                      />
                    </button>
                  </div>
                );
              }}
            </For>
          </Show>
        </Show>
      </div>
    </SettingsCard>
  );
}
