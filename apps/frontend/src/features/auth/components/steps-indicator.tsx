import { For, Show } from 'solid-js';
import type { Steps } from '@/features/auth/types/auth-schema';
import { Check } from 'lucide';
import { Icon } from '@/lib/icon';

export function StepsIndicator(props: { currentStep: number; steps: Steps[] }) {
  return (
    <div class="flex">
      <For each={props.steps}>
        {(step, i) => {
          const isCompleted = () => i() < props.currentStep;
          const isCurrent = () => i() === props.currentStep;
          return (
            <div class="relative flex min-w-0 flex-1" aria-current={isCurrent() ? 'step' : undefined}>
              <div class="flex flex-col items-center flex-1">
                <div
                  class={[
                    'size-10 rounded-full flex items-center justify-center transition-colors',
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
                      'font-semibold text-xs sm:text-sm',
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
                    'absolute top-5 left-[calc(50%+1.5rem)] w-[calc(100%-3rem)] h-0.5 transition-colors',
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
