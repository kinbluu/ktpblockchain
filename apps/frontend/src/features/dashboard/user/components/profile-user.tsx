import { Show } from 'solid-js';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { User as UserIcon, MapPin, Phone, Mail } from 'lucide';
import { Icon } from '@/lib/icon';
import type { ProfileCardProps } from '../types/user-types';

export function ProfileCardUser(props: ProfileCardProps) {
  const info = () => props.personal_info;
  const status = () => String(info()?.status ?? '').toLowerCase();
  const statusLabel = () => (status() ? status().charAt(0).toUpperCase() + status().slice(1) : '');

  return (
    <Card class="shadow-md border-slate-200">
      <CardHeader class="pb-4">
        <div class="flex items-start justify-between">
          <CardTitle class="text-lg">Profil Pengguna</CardTitle>
          <Button
            variant="ghost"
            size="sm"
            class="text-primary hover:text-primary hover:bg-blue-50"
            href="/dashboard/edit-profile"
          >
            Edit Profile
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div class="flex items-center space-x-4 mb-6 pb-6">
          <div class="shrink-0 w-20 h-20 bg-primary rounded-full flex items-center justify-center overflow-hidden shadow-md">
            <Show
              when={props.user?.image}
              fallback={<Icon icon={UserIcon} class="w-10 h-10 text-white" />}
            >
              <img
                src={props.user?.image ?? ''}
                alt={props.user?.name || 'User Avatar'}
                class="w-full h-full object-cover"
              />
            </Show>
          </div>
          <div class="flex-1 min-w-0">
            <h4 class="text-xl font-bold text-slate-900">
              {props.user?.name || info()?.nama_lengkap || 'User'}
            </h4>
            <p class="text-sm text-slate-500">
              Status:{' '}
              <Badge
                class={
                  status() === 'verified'
                    ? 'bg-green-500 text-white'
                    : status() === 'pending'
                      ? 'bg-yellow-500 text-white'
                      : status() === 'rejected'
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-500 text-white'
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
            <Icon icon={Phone} class="shrink-0 w-5 h-5 text-slate-400 mt-0.5" />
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
