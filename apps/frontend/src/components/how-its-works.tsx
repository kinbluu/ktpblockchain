import { For, Show } from 'solid-js';
import { UserPlus, CircleCheck as CheckCircle, CreditCard } from 'lucide';
import { Icon } from '@/lib/icon';

const steps = [
  { icon: UserPlus, title: 'Daftar' },
  { icon: CheckCircle, title: 'Verifikasi' },
  { icon: CreditCard, title: 'Gunakan' },
];

export function HowItsWorks() {
  return (
    <section class="py-20 px-6 bg-accent/30">
      <div class="container mx-auto">
        <h2 class="text-4xl font-bold text-center text-foreground mb-16">Cara Kerja</h2>
        <div class="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-4 max-w-4xl mx-auto">
          <For each={steps}>
            {(step, index) => (
              <div class="flex items-center gap-4">
                <div class="flex flex-col items-center">
                  <div class="w-24 h-24 rounded-full bg-primary flex items-center justify-center shadow-soft">
                    <Icon icon={step.icon} class="w-12 h-12 text-primary-foreground" />
                  </div>
                  <p class="mt-4 text-xl font-bold text-foreground">{step.title}</p>
                </div>
                <Show when={index() < steps.length - 1}>
                  <div class="hidden md:block w-16 h-0.5 bg-muted mx-4" />
                </Show>
              </div>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
