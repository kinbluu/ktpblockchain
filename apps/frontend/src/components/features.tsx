import { For } from 'solid-js';
import { Shield, Zap, Sliders } from 'lucide';
import { Card, CardContent } from './ui/card';
import { Icon } from '@/lib/icon';

const features = [
  {
    icon: Shield,
    title: 'AMAN',
    description: 'Perlindungan data dan transaksi yang aman',
    color: 'bg-primary/10',
  },
  {
    icon: Zap,
    title: 'PRAKTIS',
    description: 'Proses yang mudah dan cepat',
    color: 'bg-primary/10',
  },
  {
    icon: Sliders,
    title: 'TERKENDALI',
    description: 'Kontrol penuh atas identitas Anda',
    color: 'bg-primary/10',
  },
];

export function Features() {
  return (
    <section class="py-20 px-6">
      <div class="container mx-auto">
        <div class="grid md:grid-cols-3 gap-8">
          <For each={features}>
            {(feature) => (
              <Card class="border-0 shadow-card hover:shadow-soft transition-all duration-300 hover:-translate-y-1">
                <CardContent class="p-8 text-center space-y-4">
                  <div
                    class={`w-16 h-16 mx-auto rounded-2xl ${feature.color} flex items-center justify-center`}
                  >
                    <Icon icon={feature.icon} class="w-8 h-8 text-primary" />
                  </div>
                  <h3 class="text-xl font-bold text-foreground">{feature.title}</h3>
                  <p class="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            )}
          </For>
        </div>
      </div>
    </section>
  );
}
