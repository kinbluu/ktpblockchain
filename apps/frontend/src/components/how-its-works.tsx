import { For } from 'solid-js';
import { UserPlus, CircleCheck as CheckCircle, CreditCard } from 'lucide';
import { Icon } from '@/lib/icon';

const steps = [
  { icon: UserPlus, title: 'Daftar' },
  { icon: CheckCircle, title: 'Verifikasi' },
  { icon: CreditCard, title: 'Gunakan' },
];

export function HowItsWorks() {
  return (
    <section class="bg-accent/50 py-12 md:py-16">
      <div class="page-width">
        <h2 class="text-3xl font-bold text-center tracking-tight">Cara Kerja</h2>
        <ol class="relative mx-auto mt-9 grid max-w-3xl grid-cols-3 before:absolute before:inset-x-1/6 before:top-7 before:border-t before:border-dashed before:border-primary/40">
          <For each={steps}>
            {(step) => (
              <li class="relative flex flex-col items-center gap-3 text-sm font-semibold sm:text-base">
                <div class="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Icon icon={step.icon} class="size-6" />
                </div>
                {step.title}
              </li>
            )}
          </For>
        </ol>
      </div>
    </section>
  );
}
