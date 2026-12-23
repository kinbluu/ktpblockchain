import { For, Show } from 'solid-js';
import { Shield, Check } from 'lucide';
import { Icon } from '@/lib/icon';
import type { UserSecurity } from '../../types/user-types';

export function SecurityStatusCard(props: { security: UserSecurity }) {
  const securityChecks = () => [
    { label: 'Password updated recently', checked: props.security.password_updated_at },
    { label: 'Two-factor authentication enabled', checked: props.security.two_factor_enabled },
    { label: 'Biometric login active', checked: props.security.biometric_enabled },
    {
      label: 'Suspicious activity monitoring',
      checked: props.security.suspicious_activity_monitoring,
    },
  ];

  const activeChecks = () => securityChecks().filter((check) => check.checked).length;
  const securityLevel = () =>
    activeChecks() === 4 ? 'Strong' : activeChecks() >= 2 ? 'Medium' : 'Weak';

  const styles = () => {
    if (securityLevel() === 'Strong')
      return {
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        iconBg: 'bg-emerald-100',
        iconText: 'text-emerald-600',
        text: 'text-emerald-700',
      };
    if (securityLevel() === 'Medium')
      return {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        iconBg: 'bg-amber-100',
        iconText: 'text-amber-600',
        text: 'text-amber-700',
      };
    return {
      bg: 'bg-red-50',
      border: 'border-red-200',
      iconBg: 'bg-red-100',
      iconText: 'text-red-600',
      text: 'text-red-700',
    };
  };

  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-2 mb-6">
        <div class="w-2 h-2 bg-blue-600 rounded-full" />
        <h2 class="text-lg font-semibold text-gray-900">Security &amp; Actions</h2>
      </div>

      <div class={`${styles().bg} border ${styles().border} rounded-lg p-4 mb-6`}>
        <div class="flex items-center space-x-3">
          <div class={`w-12 h-12 ${styles().iconBg} rounded-lg flex items-center justify-center`}>
            <Icon icon={Shield} class={`w-6 h-6 ${styles().iconText}`} />
          </div>
          <div>
            <p class="text-sm text-gray-600">Security Level</p>
            <p class={`text-lg font-bold ${styles().text}`}>{securityLevel()}</p>
          </div>
        </div>
      </div>

      <div class="space-y-3">
        <For each={securityChecks()}>
          {(check) => (
            <div class="flex items-start space-x-3">
              <div
                class={[
                  'w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5',
                  check.checked ? 'bg-emerald-100' : 'bg-gray-100',
                ]}
              >
                <Show when={check.checked}>
                  <Icon icon={Check} class="w-3 h-3 text-emerald-600" />
                </Show>
              </div>
              <p class={['text-sm', check.checked ? 'text-gray-900' : 'text-gray-500']}>
                {check.label}
              </p>
            </div>
          )}
        </For>
      </div>
    </div>
  );
}
