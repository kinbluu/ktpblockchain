import { Button } from './ui/button';
import heroIllustration from '@/assets/ktp-bghero.png';

export function Hero() {
  return (
    <section class="pt-32 pb-20 px-6" style={{ background: 'var(--gradient-hero)' }}>
      <div class="container mx-auto">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div class="space-y-6">
            <h2 class="text-5xl lg:text-6xl font-bold text-foreground leading-tight">
              Identitas Anda,
              <br />
              Kendali Anda
            </h2>
            <p class="text-xl text-muted-foreground max-w-lg">
              Sistem identitas digital yang aman dan dilengkapi dengan teknologi blockchain
            </p>
            <Button
              size="lg"
              class="rounded-full text-lg px-8 py-6 shadow-lg hover:shadow-xl transition-all"
            >
              Pelajari Lebih Lanjut
            </Button>
          </div>

          <div class="flex justify-center">
            <img
              src={heroIllustration}
              width={400}
              height={400}
              alt="E KTP"
              class="max-w-full h-auto"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
