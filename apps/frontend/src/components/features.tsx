import { For } from 'solid-js';
import { Shield, Zap, Sliders } from 'lucide';
import { Icon } from '@/lib/icon';

const features = [
  {
    icon: Shield,
    title: 'Aman',
    description: 'Data dan transaksi Anda terlindungi.',
  },
  {
    icon: Zap,
    title: 'Praktis',
    description: 'Akses dokumen identitas di satu tempat.',
  },
  {
    icon: Sliders,
    title: 'Terkendali',
    description: 'Tinjau riwayat akses ke data Anda.',
  },
];

export function Features() {
  return (
    <section id="fitur" aria-label="Fitur" class="page-width grid py-6 md:grid-cols-3 md:py-14 md:gap-6 lg:gap-12 divide-y md:divide-y-0">
      <For each={features}>
        {(feature) => (
          <div class="flex gap-4 py-5 md:flex-col md:py-0 lg:flex-row">
            <div class="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Icon icon={feature.icon} class="size-6" />
            </div>
            <div>
              <h2 class="text-lg font-bold tracking-tight">{feature.title}</h2>
              <p class="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
            </div>
          </div>
        )}
      </For>
    </section>
  );
}
