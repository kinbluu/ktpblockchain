import { For, Show } from 'solid-js';
import { Building2, Shield, Check } from 'lucide';
import { Icon } from '@/lib/icon';
import type { ConnectedService } from '../../types/user-types';

export function ConnectedServicesCard(props: { services: ConnectedService[] }) {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 class="text-base font-semibold text-gray-900 mb-4">Linked Accounts</h3>

      <div class="space-y-3 mb-4">
        <For each={props.services}>
          {(service) => (
            <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div class="flex items-center space-x-3">
                <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Icon
                    icon={service.service_type === 'bank' ? Building2 : Shield}
                    class="w-5 h-5 text-blue-600"
                  />
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-900">{service.service_name}</p>
                  <Show when={service.service_identifier}>
                    <p class="text-xs text-gray-500 font-mono">{service.service_identifier}</p>
                  </Show>
                </div>
              </div>
              <Show when={service.is_connected}>
                <div class="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Icon icon={Check} class="w-4 h-4 text-emerald-600" />
                </div>
              </Show>
            </div>
          )}
        </For>
      </div>

      <button
        type="button"
        class="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <span class="text-sm font-medium">Manage Connections</span>
      </button>
      <p class="text-xs text-gray-500 text-center mt-3">Control third-party access</p>
    </div>
  );
}
