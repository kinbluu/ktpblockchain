import type { JSX } from '@solidjs/web';
import logoPng from '@/assets/logo.png';
import ShimmerText from './shimmer-text';

export function Header(props: { children?: JSX.Element }) {
  return (
    <header class="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div class="container mx-auto px-6 py-4">
        <div class="flex items-center justify-between">
          <div class="flex items-center justify-center">
            <img src={logoPng} alt="Logo E-KTP" width={90} height={90} class="h-[90px] w-[90px]" />
            <ShimmerText text="Digital ID Blockchain" class="text-xl uppercase" />
          </div>
          {props.children}
        </div>
      </div>
    </header>
  );
}
