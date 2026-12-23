import { For, Show } from 'solid-js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Shield, Calendar, X, Building2, CircleCheck as CheckCircle } from 'lucide';
import { Icon } from '@/lib/icon';
import type { ActiveConsent } from '../types/user-types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

const getExpiryStatus = (expiresAt: string | null) => {
  if (!expiresAt) return { text: 'Tidak terbatas', color: 'text-gray-600' };
  const expiryDate = new Date(expiresAt);
  const now = new Date();
  const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / 86400000);
  if (diffDays < 0) return { text: 'Kedaluwarsa', color: 'text-red-600' };
  if (diffDays === 0) return { text: 'Hari ini', color: 'text-yellow-600' };
  if (diffDays < 7) return { text: `${diffDays} hari lagi`, color: 'text-yellow-600' };
  if (diffDays < 30) return { text: `${diffDays} hari lagi`, color: 'text-blue-600' };
  return { text: `${diffDays} hari lagi`, color: 'text-green-600' };
};

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

export function ActiveConsentsUser(props: {
  consents: ActiveConsent[];
  onRevoke: (id: string) => void;
}) {
  const activeConsents = () => props.consents.filter((c) => c.status === 'active');

  return (
    <Card class="gap-4 shadow-xs">
      <CardHeader class="block px-4 sm:px-6">
        <div class="flex items-center justify-between">
          <div>
            <CardTitle class="text-lg">Persetujuan Aktif</CardTitle>
            <p class="text-sm text-slate-500 mt-1">Kelola izin akses data Anda</p>
          </div>
          <Badge class="flex items-center gap-1">
            <Icon icon={CheckCircle} class="w-3 h-3" />
            <span>{activeConsents().length} Aktif</span>
          </Badge>
        </div>
      </CardHeader>

      <CardContent class="space-y-4 px-4 sm:px-6">
        <Show
          when={activeConsents().length > 0}
          fallback={
            <div class="text-center py-8">
              <Icon icon={Shield} class="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p class="text-sm text-slate-500">Tidak ada persetujuan aktif saat ini</p>
            </div>
          }
        >
          <ScrollArea class="[&>div]:max-h-100">
            <div class="grid grid-cols-1 gap-4 @4xl:grid-cols-2">
              <For each={activeConsents()}>
                {(consent) => {
                  const expiryStatus = () => getExpiryStatus(consent.expires_at);
                  return (
                    <div class="min-w-0 rounded-xl border p-3 sm:p-5">
                      <div class="flex items-start justify-between mb-4">
                        <div class="flex items-start space-x-3 flex-1 min-w-0">
                          <div class="shrink-0 w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Icon icon={Building2} class="w-6 h-6 text-blue-600" />
                          </div>
                          <div class="flex-1 min-w-0">
                            <h4 class="text-sm font-semibold wrap-anywhere sm:text-base">
                              {consent.organization}
                            </h4>
                            <p class="text-sm text-slate-500">{consent.organization_type}</p>
                          </div>
                        </div>
                        <Button
                          onClick={() => props.onRevoke(consent.id)}
                          variant="ghost"
                          size="icon"
                          class="shrink-0 text-muted-foreground hover:text-red-600 hover:bg-red-50"
                          aria-label={'Cabut persetujuan ' + consent.organization}
                          title="Cabut persetujuan"
                        >
                          <Icon icon={X} class="w-5 h-5" />
                        </Button>
                      </div>

                      <div class="space-y-3">
                        <div>
                          <p class="text-xs text-slate-500 mb-2 font-medium">
                            Data yang dibagikan:
                          </p>
                          <div class="flex flex-wrap gap-2">
                            <For each={consent.data_shared}>
                              {(data) => (
                                <Badge class="text-xs" variant="secondary">
                                  {data}
                                </Badge>
                              )}
                            </For>
                          </div>
                        </div>

                        <div>
                          <p class="text-xs text-slate-500 mb-1 font-medium">Tujuan:</p>
                          <p class="text-sm text-slate-700">{consent.purpose}</p>
                        </div>

                        <div class="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
                          <div class="flex items-center space-x-2 text-xs text-slate-500">
                            <Icon icon={Calendar} class="w-4 h-4 shrink-0" />
                            <span>Diberikan: {formatDate(consent.granted_at)}</span>
                          </div>
                          <Show when={consent.expires_at}>
                            <div class={cn('text-xs font-semibold', expiryStatus().color)}>
                              Berakhir: {expiryStatus().text}
                            </div>
                          </Show>
                        </div>
                      </div>
                    </div>
                  );
                }}
              </For>
            </div>
          </ScrollArea>
          <Alert class="mt-4 border border-yellow-200 bg-yellow-50">
            <AlertDescription>
              <strong class="block mb-1 text-yellow-800">Catatan Penting:</strong>
              <span class="text-xs text-yellow-800">
                Anda dapat mencabut persetujuan kapan saja. Pencabutan akan menghentikan akses pihak
                ketiga.
              </span>
            </AlertDescription>
          </Alert>
        </Show>
      </CardContent>
    </Card>
  );
}
