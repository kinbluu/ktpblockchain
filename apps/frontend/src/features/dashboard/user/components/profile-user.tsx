import { Show } from 'solid-js';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { User as UserIcon, MapPin, Map, Mail } from 'lucide';
import { Icon } from '@/lib/icon';
import type { ProfileCardProps } from '../types/user-types';

export function ProfileCardUser(props: ProfileCardProps) {
  const info = () => props.personal_info;
  const status = () => String(info()?.status ?? '').toLowerCase();
  const statusLabel = () => {
    switch (status()) {
      case 'verified': return 'Terverifikasi';
      case 'pending': return 'Menunggu';
      case 'rejected': return 'Ditolak';
      default: return info()?.status || 'Status belum tersedia';
    }
  };

  return (
    <Card class="min-w-0 gap-4 shadow-xs">
      <CardHeader class="block px-4 sm:px-6">
        <div class="flex items-center justify-between gap-2">
          <CardTitle class="text-lg">Profil Pengguna</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            class="text-primary hover:text-primary hover:bg-blue-50"
            href="/dashboard/edit-profile"
          >
            Edit profil
          </Button>
        </div>
      </CardHeader>

      <CardContent class="px-4 sm:px-6">
        <div class="mb-5 flex items-center gap-4">
          <div class="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full bg-primary/10">
            <Show
              when={props.user?.image}
              fallback={<Icon icon={UserIcon} class="size-7 text-primary" />}
            >
              <img
                src={props.user?.image ?? ''}
                alt={props.user?.name || 'User Avatar'}
                class="w-full h-full object-cover"
              />
            </Show>
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="mb-1 wrap-anywhere text-lg font-semibold">
              {props.user?.name || info()?.nama_lengkap || 'User'}
            </h4>
            <p class="text-sm text-slate-500">
              <Badge
                class={
                  status() === 'verified'
                    ? 'bg-green-100 text-green-700'
                    : status() === 'pending'
                      ? 'bg-orange-100 text-orange-700'
                      : status() === 'rejected'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-muted text-muted-foreground'
                }
                variant="default"
              >
                {statusLabel()}
              </Badge>
            </p>
          </div>
        </div>

        <Separator class="mb-6" />

        <div class="space-y-4">
          <div class="flex items-start space-x-3">
            <Icon icon={MapPin} class="shrink-0 w-5 h-5 text-slate-400 mt-0.5" />
            <div class="flex-1 min-w-0">
              <p class="text-xs text-slate-500 mb-1">Kota</p>
              <p class="text-sm font-medium text-slate-900">
                {info()?.kota ?? 'Kota Tidak Diketahui'}
              </p>
            </div>
          </div>
          <div class="flex items-start space-x-3">
            <Icon icon={Map} class="shrink-0 w-5 h-5 text-slate-400 mt-0.5" />
            <div class="flex-1 min-w-0">
              <p class="text-xs text-slate-500 mb-1">Provinsi</p>
              <p class="text-sm font-medium text-slate-900">
                {info()?.provinsi ?? 'Provinsi Tidak Diketahui'}
              </p>
            </div>
          </div>
          <Show when={props.user?.email}>
            <div class="flex items-start space-x-3">
              <Icon icon={Mail} class="shrink-0 w-5 h-5 text-slate-400 mt-0.5" />
              <div class="flex-1 min-w-0">
                <p class="text-xs text-slate-500 mb-1">Email</p>
                <p class="text-sm font-medium text-slate-900 break-all">{props.user?.email}</p>
              </div>
            </div>
          </Show>
        </div>
      </CardContent>
    </Card>
  );
}
