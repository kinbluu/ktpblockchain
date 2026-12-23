import { Show } from 'solid-js';
import { Check } from 'lucide';
import { Icon } from '@/lib/icon';
import type { AuthUser } from '@/lib/auth';
import type { KtpRecord } from '@/lib/services';

export function IdentityCard(props: { profile: KtpRecord; user?: AuthUser }) {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-2 mb-6">
        <div class="w-2 h-2 bg-blue-600 rounded-full" />
        <h2 class="text-lg font-semibold text-gray-900">Personal Information</h2>
      </div>

      <div class="flex items-start justify-between">
        <div class="flex items-center space-x-6">
          <div class="relative">
            <div class="w-32 h-32 rounded-full overflow-hidden bg-gray-100">
              <div class="w-full h-full flex items-center justify-center bg-linear-to-br from-blue-500 to-blue-600">
                <span class="text-4xl font-bold text-white">
                  <Show
                    when={props.user?.image}
                    fallback={props.profile.nama_lengkap.charAt(0).toLocaleUpperCase()}
                  >
                    <img
                      src={props.user?.image ?? ''}
                      alt={props.user?.name || 'User Avatar'}
                      class="w-full h-full object-cover"
                      width={128}
                      height={128}
                    />
                  </Show>
                </span>
              </div>
            </div>
            <Show when={props.profile.isVerified}>
              <div class="absolute bottom-0 right-0 w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center border-4 border-white">
                <Icon icon={Check} class="w-5 h-5 text-white" />
              </div>
            </Show>
          </div>

          <div>
            <h3 class="text-xl font-bold text-gray-900 mb-2">{props.profile.nama_lengkap}</h3>
            <div class="space-y-2">
              <div class="flex items-center space-x-2">
                <span class="text-xs font-medium text-gray-600">Verification Status:</span>
                <span class="text-xs font-semibold text-blue-600 uppercase">
                  {props.profile.isVerified ? 'Verified' : 'Not Verified'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
