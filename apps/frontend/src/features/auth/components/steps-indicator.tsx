import { For, Show } from 'solid-js';
import type { Steps } from '@/features/auth/types/auth-schema';
import { Check } from 'lucide';
import { Icon } from '@/lib/icon';

export function StepsIndicator(props: { currentStep: number; steps: Steps[] }) {
  return (
    <div class="flex items-center justify-between mb-8">
      <For each={props.steps}>
        {(step, i) => {
          const isCompleted = () => i() < props.currentStep;
          const isCurrent = () => i() === props.currentStep;
          return (
            <div class="flex items-center flex-1">
              <div class="flex flex-col items-center flex-1">
                <div
                  class={[
                    'w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold duration-300 shadow-lg transition-colors',
                    isCompleted()
                      ? 'bg-green-500 text-white'
                      : isCurrent()
                        ? 'bg-primary text-white'
                        : 'bg-gray-200 text-gray-600',
                  ]}
                >
                  <Show when={isCompleted()} fallback={<Icon icon={step.icon} class="w-5 h-5" />}>
                    <Icon icon={Check} class="w-5 h-5" />
                  </Show>
                </div>
                <div class="text-center mt-2">
                  <span
                    class={[
                      'font-semibold text-sm',
                      isCurrent() ? 'text-blue-600' : 'text-gray-500',
                    ]}
                  >
                    {step.name}
                  </span>
                </div>
              </div>
              <Show when={i() < props.steps.length - 1}>
                <div
                  class={[
                    'flex-1 h-0.5 mx-2 transition-colors',
                    isCompleted() ? 'bg-green-500' : 'bg-gray-200',
                  ]}
                />
              </Show>
            </div>
          );
        }}
      </For>
    </div>
  );
}
