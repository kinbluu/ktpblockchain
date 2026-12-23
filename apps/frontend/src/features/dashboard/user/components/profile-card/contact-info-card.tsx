import { Show } from 'solid-js';
import type { PersonalInfoSchema } from '@/features/auth/types/register-schema';
import { Mail, Phone, Check } from 'lucide';
import { Icon } from '@/lib/icon';

export function ContactInfoCard(props: {
  profile: PersonalInfoSchema;
  UserInfo: { email: string; emailVerified?: boolean };
}) {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-2 mb-6">
        <div class="w-2 h-2 bg-blue-600 rounded-full" />
        <h2 class="text-lg font-semibold text-gray-900">Contact Information</h2>
      </div>

      <div class="space-y-4">
        <div class="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Icon icon={Mail} class="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p class="text-xs text-gray-600">Email</p>
              <p class="text-sm font-medium text-gray-900">{props.UserInfo.email}</p>
            </div>
          </div>
          <Show when={props.UserInfo.emailVerified}>
            <div class="flex items-center space-x-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">
              <Icon icon={Check} class="w-3 h-3" />
              <span class="text-xs font-medium">Verified</span>
            </div>
          </Show>
        </div>

        <div class="flex items-center justify-between py-3 px-4 bg-gray-50 rounded-lg">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Icon icon={Phone} class="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p class="text-xs text-gray-600">Phone</p>
              <p class="text-sm font-medium text-gray-900">{props.profile.phone}</p>
            </div>
          </div>
          <div class="flex items-center space-x-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">
            <Icon icon={Check} class="w-3 h-3" />
            <span class="text-xs font-medium">Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
}
