import { ArrowDown } from 'lucide';
import { Icon } from '@/lib/icon';
import { Button } from './ui/button';
import heroIllustration from '@/assets/ktp-bghero.png';

export function Hero() {
  return (
    <section class="overflow-hidden bg-linear-to-br from-card via-blue-50/60 to-blue-100 dark:via-background dark:to-accent">
      <div class="page-width grid items-center gap-10 py-12 md:grid-cols-[1.2fr_1fr] md:py-16 lg:py-20">
        <div class="relative z-10 text-center md:text-left">
          <h1 class="text-[clamp(2.25rem,5.6vw,4.5rem)] leading-[1.08] font-bold tracking-tighter">
            Identitas Anda,
            <br />
            <span class="text-primary">Kendali Anda</span>
          </h1>
          <p class="mx-auto mt-5 max-w-md text-pretty leading-relaxed text-muted-foreground md:mx-0 lg:text-lg">
            Kelola identitas digital Anda dan atur siapa yang dapat mengakses data Anda dengan teknologi blockchain.
          </p>
          <Button href="#fitur" size="lg" class="mt-7 h-12 rounded-full gap-3 has-[>svg]:px-6 shadow-md">
            Pelajari Lebih Lanjut
            <Icon icon={ArrowDown} class="size-4" />
          </Button>
        </div>
        <div class="relative mx-auto grid aspect-square w-3/4 max-w-60 place-items-center rounded-full border border-primary/15 bg-primary/5 ring-1 ring-primary/10 ring-offset-12 ring-offset-transparent md:w-full md:max-w-96">
          <img src={heroIllustration} width={386} height={394} alt="" class="h-auto w-4/5 -rotate-6 drop-shadow-xl" />
        </div>
      </div>
    </section>
  );
}
